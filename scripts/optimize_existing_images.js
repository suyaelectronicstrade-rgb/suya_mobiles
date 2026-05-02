const admin = require('firebase-admin');
const sharp = require('sharp');
const axios = require('axios');

// 1. INITIALIZE FIREBASE ADMIN
const serviceAccount = require('../serviceAccountKey.json');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const TIMEOUT = 60000; // 60 seconds for larger files

/**
 * Main function to optimize an existing image and return the new URL
 */
async function optimizeImage(fullUrl) {
    try {
        // Extract bucket name and path from Firebase URL
        // Format: https://firebasestorage.googleapis.com/v0/b/[BUCKET]/o/[PATH]?alt=media
        const bucketMatch = fullUrl.match(/\/b\/([^/]+)\/o\//);
        if (!bucketMatch) return null;
        
        const bucketName = bucketMatch[1];
        const encodedPath = fullUrl.split('/o/')[1].split('?')[0];
        const originalPath = decodeURIComponent(encodedPath);
        
        // Skip if already in the optimized folder
        if (originalPath.startsWith('optimized/')) return null;

        const bucket = admin.storage().bucket(bucketName);
        const file = bucket.file(originalPath);

        // Check if original exists
        const [exists] = await file.exists();
        if (!exists) {
            // Silence common 404s unless needed for debugging
            // console.log(`\n   [404] Missing: ${originalPath}`);
            return null;
        }

        const newPath = `optimized/${originalPath}.webp`;
        const newFile = bucket.file(newPath);

        // Skip if already optimized file exists
        const [optimizedExists] = await newFile.exists();
        if (optimizedExists) {
            return `https://storage.googleapis.com/${bucketName}/${newPath}`;
        }

        // Download the image
        const response = await axios({ 
            url: fullUrl, 
            responseType: 'arraybuffer', 
            timeout: TIMEOUT,
            validateStatus: (status) => status === 200
        });
        const buffer = Buffer.from(response.data);

        // Optimize using Sharp
        const optimizedBuffer = await sharp(buffer)
            .resize({ width: 1000, withoutEnlargement: true })
            .webp({ quality: 80 })
            .toBuffer();

        // Save to optimized/ path with public access
        await newFile.save(optimizedBuffer, {
            contentType: 'image/webp',
            public: true,
            metadata: {
                metadata: {
                    optimized: 'true',
                    original: originalPath
                }
            }
        });

        // Return GCS public URL (faster than firebasestorage URLs)
        return `https://storage.googleapis.com/${bucketName}/${newPath}`;
    } catch (error) {
        // console.error(`\n   [ERROR] ${fullUrl}: ${error.message}`);
        return null;
    }
}

/**
 * Migrates a collection and updates image fields
 */
async function migrateCollection(collectionName, fields) {
    console.log(`\n📂 Processing Collection: ${collectionName}`);
    const snapshot = await db.collection(collectionName).get();
    const total = snapshot.size;
    let processed = 0;
    let updatedCount = 0;

    // Helper to process a single field (string or array)
    async function processValue(val) {
        if (!val || typeof val !== 'string') return val;
        
        // Skip if not a Firebase URL or already optimized
        if (!val.includes('firebasestorage.googleapis.com') || val.toLowerCase().includes('.webp')) {
            return val;
        }

        const newUrl = await optimizeImage(val);
        return newUrl || val; // Return new URL if successful, else original
    }

    for (const doc of snapshot.docs) {
        const data = doc.data();
        let needsUpdate = false;
        const updatedData = {};

        for (const field of fields) {
            const val = data[field];
            if (!val) continue;

            if (Array.isArray(val)) {
                const newArray = await Promise.all(val.map(processValue));
                if (JSON.stringify(newArray) !== JSON.stringify(val)) {
                    updatedData[field] = newArray;
                    needsUpdate = true;
                }
            } else {
                const newVal = await processValue(val);
                if (newVal !== val) {
                    updatedData[field] = newVal;
                    needsUpdate = true;
                }
            }
        }

        if (needsUpdate) {
            await doc.ref.update(updatedData);
            updatedCount++;
        }

        processed++;
        const progress = ((processed / total) * 100).toFixed(1);
        process.stdout.write(`\r[${'='.repeat(Math.floor(progress / 5)).padEnd(20)}] ${progress}% | ${processed}/${total} | Updated: ${updatedCount}`);
    }
    console.log(`\n✅ Finished ${collectionName}`);
}

/**
 * Main runner
 */
async function run() {
    try {
        console.log('🚀 MOBIFIX IMAGE OPTIMIZER v3.0');
        console.log('--------------------------------');

        const jobs = [
            { name: 'brands', fields: ['image'] },
            { name: 'mobileModels', fields: ['imageModel', 'otherImages'] },
            { name: 'mobilemodelslist', fields: ['imageUrl', 'image'] },
            { name: 'tabletmodelslist', fields: ['imageUrl', 'image'] },
            { name: 'orders', fields: ['image', 'deviceImages'] },
            { name: 'tabletorders', fields: ['image', 'deviceImages'] },
            { name: 'laptoporders', fields: ['image', 'deviceImages'] }
        ];

        for (const job of jobs) {
            await migrateCollection(job.name, job.fields);
        }

        console.log('\n\n✨ ALL MIGRATIONS COMPLETE!');
        process.exit(0);
    } catch (error) {
        console.error('\n\n❌ CRITICAL ERROR:', error);
        process.exit(1);
    }
}

run();
