// Filter models by brand, series, and search query
export function filterModelsByBrand(models, brandName, seriesName, searchQuery = '') {
  if (!models || models.length === 0) return [];
  
  let filtered = models;
  
  // Apply series filtering first if specified
  if (seriesName) {
    filtered = models.filter(model => {
      const modelName = (model.name || '').toLowerCase();
      const lowerBrandName = brandName.toLowerCase();
      const cleanSeries = seriesName.toLowerCase().replace(/ series$/i, '').trim();

      // =================== SAMSUNG FILTERING ===================
      if (lowerBrandName.includes('samsung')) {
        // Galaxy A Series
        if (cleanSeries === 'a' || cleanSeries.includes('galaxy a')) {
          return /galaxy\s+a\d+/i.test(modelName) || /\ba\d+\b/i.test(modelName);
        }
        
        // Galaxy J Series  
        if (cleanSeries === 'j' || cleanSeries.includes('galaxy j')) {
          return /galaxy\s+j\d+/i.test(modelName) || /\bj\d+\b/i.test(modelName);
        }
        
        // Galaxy S Series
        if ((cleanSeries === 's' || cleanSeries.includes('galaxy s')) && !cleanSeries.includes('note')) {
          return /galaxy\s+s\d+/i.test(modelName) || /\bs\d+\b/i.test(modelName);
        }
        
        // Galaxy Note Series
        if (cleanSeries.includes('note')) {
          return modelName.includes('note');
        }
        
        // Galaxy M Series
        if (cleanSeries === 'm' || cleanSeries.includes('galaxy m')) {
          return /galaxy\s+m\d+/i.test(modelName) || /\bm\d+\b/i.test(modelName);
        }
        
        // Galaxy F Series
        if (cleanSeries === 'f' || cleanSeries.includes('galaxy f')) {
          return /galaxy\s+f\d+/i.test(modelName) || /\bf\d+\b/i.test(modelName);
        }
        
        // Galaxy C Series
        if (cleanSeries === 'c' || cleanSeries.includes('galaxy c')) {
          return /galaxy\s+c\d+/i.test(modelName) || /\bc\d+\b/i.test(modelName);
        }

        // Galaxy Z Series (Fold/Flip)
        if (cleanSeries === 'z' || cleanSeries.includes('galaxy z') || cleanSeries.includes('fold') || cleanSeries.includes('flip')) {
          return modelName.includes('z fold') || modelName.includes('z flip') || modelName.includes('galaxy z') || (modelName.includes('fold') && !modelName.includes('tab')) || modelName.includes('flip');
        }
        
        // Galaxy On Series
        if (cleanSeries.includes('on')) {
          return modelName.includes('on') && !modelName.includes('only');
        }
        
        // Fallback: If cleanSeries is part of the model name
        return modelName.includes(cleanSeries);
      }

      // =================== XIAOMI/REDMI FILTERING ===================
      else if (lowerBrandName.includes('xiaomi') || lowerBrandName.includes('redmi')) {
        // Handle Note series first
        if (cleanSeries.includes('note')) {
          return /redmi\s+note/i.test(modelName);
        }
        
        // Handle K series
        if (cleanSeries.includes('k')) {
          return /redmi\s+k\d*/i.test(modelName);
        }
        
        // Handle Y series
        if (cleanSeries.includes('y')) {
          return /redmi\s+y\d*/i.test(modelName);
        }
        
        // Handle A series
        if (cleanSeries.includes('a')) {
          return /redmi\s+a\d*/i.test(modelName);
        }
        
        // Handle numeric series - check both "redmi 10" pattern and just numbers
        if (/\d+/.test(cleanSeries)) {
          const seriesNum = cleanSeries.match(/\d+/)[0];
          
          // Multiple patterns for flexibility:
          // 1. "Redmi 10", "Redmi 10A", "Redmi 10 Power"
          const pattern1 = new RegExp(`redmi\\s+${seriesNum}[a-z]*\\b`, 'i');
          // 2. Just the number with word boundary
          const pattern2 = new RegExp(`\\b${seriesNum}[a-z]*\\b`, 'i');
          
          return (pattern1.test(modelName) || pattern2.test(modelName)) && 
                 !modelName.includes('note'); // Exclude note series
        }
        
        // Handle pure letter series
        if (/^[a-z]$/i.test(cleanSeries)) {
          const letter = cleanSeries.toLowerCase();
          return new RegExp(`redmi\\s+${letter}\\d*\\b`, 'i').test(modelName);
        }
        
        // Handle Xiaomi Mi series
        if (cleanSeries.includes('xiaomi') || cleanSeries.includes('mi')) {
          return /\bmi\s+\d+/i.test(modelName) && !modelName.includes('redmi');
        }

        return false; // No match found for Redmi/Xiaomi
      }

      // =================== REALME FILTERING ===================
      else if (lowerBrandName.includes('realme')) {
        // Handle numeric series (e.g., "Realme 10 Series" -> "10")
        if (/\d+/.test(cleanSeries)) {
          const seriesNum = cleanSeries.match(/\d+/)[0];
          return new RegExp(`realme\\s+${seriesNum}[a-z]*\\b`, 'i').test(modelName);
        }
        
        // Handle alphabet series (e.g., "Realme C Series" -> "c")
        if (/^[a-z]$/.test(cleanSeries)) {
          const letter = cleanSeries;
          return new RegExp(`realme\\s+${letter}\\d*\\b`, 'i').test(modelName);
        }

        if (cleanSeries.includes('gt')) return modelName.includes('realme') && modelName.includes('gt');
        if (cleanSeries.includes('narzo')) return modelName.includes('realme') && modelName.includes('narzo');
        if (cleanSeries.includes('x')) return /realme\s+x\d*/i.test(modelName);
        if (cleanSeries.includes('c')) return /realme\s+c\d+/i.test(modelName);
        if (cleanSeries.includes('u')) return /realme\s+u\d*/i.test(modelName);
        if (cleanSeries.includes('p')) return /realme\s+p\d*/i.test(modelName);
        
        return false; // No match found for Realme
      }

      // =================== ONEPLUS FILTERING ===================
      else if (lowerBrandName.includes('oneplus')) {
        if (cleanSeries.includes('nord ce')) {
          return modelName.includes('oneplus') && modelName.includes('nord') && modelName.includes('ce');
        }
        if (cleanSeries.includes('nord n')) {
          return modelName.includes('oneplus') && modelName.includes('nord') && /\bn\d/i.test(modelName);
        }
        if (cleanSeries.includes('nord')) {
          return modelName.includes('oneplus') && modelName.includes('nord');
        }
        if (/\d+/.test(cleanSeries)) {
          const seriesNum = cleanSeries.match(/\d+/)[0];
          return new RegExp(`oneplus\\s+${seriesNum}[a-z]*\\b`, 'i').test(modelName);
        }
        
        return false; // No match found for OnePlus
      }

      // =================== VIVO FILTERING ===================
      else if (lowerBrandName.includes('vivo')) {
        if (cleanSeries.includes('v')) {
          return /vivo\s+v\d+/i.test(modelName) || /\bv\d+\b/i.test(modelName);
        }
        if (cleanSeries.includes('x')) {
          return /vivo\s+x\d+/i.test(modelName) || /\bx\d+\b/i.test(modelName);
        }
        if (cleanSeries.includes('y')) {
          return /vivo\s+y\d+/i.test(modelName) || /\by\d+\b/i.test(modelName);
        }
        if (cleanSeries.includes('t')) {
          return /vivo\s+t\d+/i.test(modelName) || /\bt\d+\b/i.test(modelName);
        }
        if (cleanSeries.includes('s')) {
          return /vivo\s+s\d+/i.test(modelName) || /\bs\d+\b/i.test(modelName);
        }
        if (cleanSeries.includes('z')) {
          return /vivo\s+z\d+/i.test(modelName) || /\bz\d+\b/i.test(modelName);
        }
        if (cleanSeries.includes('nex') || cleanSeries.includes('iqoo')) {
          return modelName.includes(cleanSeries);
        }
        
        return false; // No match found for Vivo
      }

      // =================== OPPO FILTERING ===================
      else if (lowerBrandName.includes('oppo')) {
        if (cleanSeries.includes('a')) {
          return /oppo\s+a\d+/i.test(modelName) || /\ba\d+\b/i.test(modelName);
        }
        if (cleanSeries.includes('f')) {
          return /oppo\s+f\d+/i.test(modelName) || /\bf\d+\b/i.test(modelName);
        }
        if (cleanSeries.includes('k')) {
          return /oppo\s+k\d+/i.test(modelName) || /\bk\d+\b/i.test(modelName);
        }
        if (cleanSeries.includes('reno')) {
          return modelName.includes('reno');
        }
        if (cleanSeries.includes('find')) {
          return modelName.includes('find');
        }
        
        return false; // No match found for Oppo
      }

      // =================== MOTOROLA FILTERING ===================
      else if (lowerBrandName.includes('motorola') || lowerBrandName.includes('moto')) {
        if (cleanSeries.includes('e')) {
          return /moto\s+e\d*/i.test(modelName);
        }
        if (cleanSeries.includes('g')) {
          return /moto\s+g\d*/i.test(modelName);
        }
        if (cleanSeries.includes('z')) {
          return /moto\s+z\d*/i.test(modelName);
        }
        if (cleanSeries.includes('one')) {
          return modelName.includes('one');
        }
        if (cleanSeries.includes('edge')) {
          return modelName.includes('edge');
        }
        if (cleanSeries.includes('razr')) {
          return modelName.includes('razr');
        }
        
        return false; // No match found for Motorola
      }

      // =================== APPLE FILTERING ===================
      else if (lowerBrandName.includes('apple') || lowerBrandName.includes('iphone')) {
        if (/\d+/.test(cleanSeries)) {
          const seriesNum = cleanSeries.match(/\d+/)[0];
          return new RegExp(`iphone\\s+${seriesNum}[a-z]*\\b`, 'i').test(modelName);
        }
        if (cleanSeries.includes('se')) {
          return modelName.includes('se');
        }
        
        return false; // No match found for Apple
      }

      // =================== OTHER BRANDS ===================
      else {
        // Generic filtering for other brands
        if (/\d+/.test(cleanSeries)) {
          const seriesNum = cleanSeries.match(/\d+/)[0];
          return modelName.includes(seriesNum);
        }
        
        // Check if the series name is in the model name
        return modelName.includes(cleanSeries);
      }
    });
  }
  
  // Apply search filtering if specified
  if (searchQuery && searchQuery.trim()) {
    const query = searchQuery.trim().toLowerCase();
    filtered = filtered.filter(model => {
      const modelName = (model.name || model.modelName || '').toLowerCase();
      const brandName = (model.brandName || '').toLowerCase();
      
      return modelName.includes(query) || brandName.includes(query);
    });
  }
  
  return filtered;
}