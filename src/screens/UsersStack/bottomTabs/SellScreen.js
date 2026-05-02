import { InteractionManager } from 'react-native'
import React, { useState, useEffect } from 'react'
import { SegmentedButtons } from 'react-native-paper'
import MobileBrandListCard from '../screens/MobileBrandListCard'
import { getBrands } from '../../../../api/productApi'
import FastImage from '@d11/react-native-fast-image'
import CView from '../../../components/common/CView'

const SellScreen = ({ route }) => {

    const [brands, setBrands] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deviceType, setDeviceType] = useState(route?.params?.deviceType || 'mobile');

    useEffect(() => {
        setDeviceType(route?.params?.deviceType || 'mobile');
    }, [route?.params?.deviceType]);

    useEffect(() => {
        const task = InteractionManager.runAfterInteractions(() => {
            const loadBrands = async () => {
                try {
                    setLoading(true);
                    const brandsList = await getBrands();
                    // Prefetch all brand images
                    const imagesToPrefetch = brandsList
                        .filter(brand => brand.image)
                        .map(brand => ({
                            uri: brand.image,
                            priority: FastImage.priority.high,
                        }));

                    await FastImage.preload(imagesToPrefetch);
                    setBrands(brandsList);
                } catch (error) {
                    console.error('Error loading brands:', error);
                } finally {
                    setLoading(false);
                }
            };

            loadBrands();
        });

        return () => task.cancel();
    }, []);

    return (
        <CView edges={['']} style={{ flex: 1, backgroundColor: 'white', }}>
            <SegmentedButtons
                value={deviceType}
                onValueChange={setDeviceType}
                buttons={[
                    { value: 'mobile', label: 'Mobile' },
                    { value: 'tablet', label: 'Tablet' },
                ]}
                style={{
                    marginHorizontal: 16,
                    marginVertical: 10,
                    paddingTop: 30,
                }}
            />

            <MobileBrandListCard
                brands={brands}
                loading={loading}
                deviceType={deviceType}
            />
        </CView>
    )
}

export default SellScreen