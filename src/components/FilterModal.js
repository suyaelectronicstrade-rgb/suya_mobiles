import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ScrollView, Dimensions, StatusBar, Pressable } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import theme from '../helpers/theme';
import { responsiveWidth, responsivePadding, responsiveRadius } from '../helpers/responsiveStyles';
import { getReferenceData } from '../../api/productApi';
import MultiSlider from '@ptomasroos/react-native-multi-slider';
import CView from './common/CView';

const MAX_PRICE = 300000;

const FilterModal = ({ visible, onClose, filters, setFilters, onApply }) => {
  const { priceRange, ramFilter = [], storageFilter = [], screenSizeFilter = [], batteryFilter = [], cameraFilter = [] } = filters;
  const [tempPriceRange, setTempPriceRange] = React.useState(priceRange);
  const [referenceData, setReferenceData] = React.useState({
    ramSizes: [],
    storageSizes: [],
    screenSizes: [],
    batteryCapacities: [],
    cameraQualities: [],
  });

  React.useEffect(() => {
    getReferenceData().then(setReferenceData).catch(() => { });
  }, []);

  React.useEffect(() => {
    setTempPriceRange(priceRange);
  }, [priceRange]);

  const toggleFilter = (key, value) => {
    setFilters((prev) => {
      const currentValues = prev[key] || [];
      const updatedValues = currentValues.includes(value)
        ? currentValues.filter((item) => item !== value) // Remove if already selected
        : [...currentValues, value]; // Add if not selected
      return { ...prev, [key]: updatedValues };
    });
  };

  const handlePriceRangeChange = (values) => {
    setTempPriceRange(values);
  };

  const handlePriceRangeComplete = (values) => {
    setFilters((prev) => ({ ...prev, priceRange: values }));
  };

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <Pressable style={styles.overlayBackground} onPress={onClose} />
      <CView edges={['bottom']} style={styles.fullScreenModal}>
        <StatusBar translucent={false} hidden={false} barStyle="dark-content" backgroundColor={theme.colors.surface} />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.modalTitle}>Filters</Text>

          {/* Price Range */}
          <View style={styles.filterCard}>
            <Text style={styles.filterLabel}>
              <Icon name="currency-inr" size={16} color={theme.colors.primary} /> Price Range
            </Text>
            <MultiSlider
              values={tempPriceRange}
              min={0}
              max={MAX_PRICE}
              step={1000}
              onValuesChange={handlePriceRangeChange}
              onValuesChangeFinish={handlePriceRangeComplete}
              selectedStyle={{ backgroundColor: theme.colors.primary }}
              markerStyle={{ backgroundColor: theme.colors.primary }}
              containerStyle={styles.slider}
              sliderLength={Dimensions.get('window').width - 60}
              trackStyle={{ backgroundColor: theme.colors.placeholder }}
            />
            <Text style={styles.filterValue}>₹{tempPriceRange[0]} - ₹{tempPriceRange[1]}</Text>
          </View>

          {/* RAM */}
          <View style={styles.filterCard}>
            <Text style={styles.filterLabel}>
              <Icon name="memory" size={16} color={theme.colors.primary} /> RAM
            </Text>
            <FlatList
              data={referenceData.ramSizes}
              horizontal
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.filterOption,
                    ramFilter.includes(item) && styles.selectedFilterOption,
                  ]}
                  onPress={() => toggleFilter('ramFilter', item)}
                >
                  <Text style={styles.filterOptionText}>{item}</Text>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item}
            />
          </View>

          {/* Storage */}
          <View style={styles.filterCard}>
            <Text style={styles.filterLabel}>
              <Icon name="harddisk" size={16} color={theme.colors.primary} /> Storage
            </Text>
            <FlatList
              data={referenceData.storageSizes}
              horizontal
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.filterOption,
                    storageFilter.includes(item) && styles.selectedFilterOption,
                  ]}
                  onPress={() => toggleFilter('storageFilter', item)}
                >
                  <Text style={styles.filterOptionText}>{item}</Text>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item}
            />
          </View>

          {/* Screen Sizes */}
          <View style={styles.filterCard}>
            <Text style={styles.filterLabel}>
              <Icon name="cellphone" size={16} color={theme.colors.primary} /> Screen Sizes
            </Text>
            <FlatList
              data={referenceData.screenSizes}
              horizontal
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.filterOption,
                    screenSizeFilter.includes(item) && styles.selectedFilterOption,
                  ]}
                  onPress={() => toggleFilter('screenSizeFilter', item)}
                >
                  <Text style={styles.filterOptionText}>{item}</Text>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item}
            />
          </View>

          {/* Battery Capacities */}
          <View style={styles.filterCard}>
            <Text style={styles.filterLabel}>
              <Icon name="battery" size={16} color={theme.colors.primary} /> Battery Capacities
            </Text>
            <FlatList
              data={referenceData.batteryCapacities}
              horizontal
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.filterOption,
                    batteryFilter.includes(item) && styles.selectedFilterOption,
                  ]}
                  onPress={() => toggleFilter('batteryFilter', item)}
                >
                  <Text style={styles.filterOptionText}>{item}</Text>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item}
            />
          </View>

          {/* Camera Qualities */}
          <View style={styles.filterCard}>
            <Text style={styles.filterLabel}>
              <Icon name="camera" size={16} color={theme.colors.primary} /> Camera Qualities
            </Text>
            <FlatList
              data={referenceData.cameraQualities}
              horizontal
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.filterOption,
                    cameraFilter.includes(item) && styles.selectedFilterOption,
                  ]}
                  onPress={() => toggleFilter('cameraFilter', item)}
                >
                  <Text style={styles.filterOptionText}>{item}</Text>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item}
            />
          </View>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.applyButton} onPress={onApply}>
              <Text style={styles.buttonText}>Apply</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.buttonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </CView>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
    zIndex: 9999,
    justifyContent: 'flex-end',
  },
  overlayBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  fullScreenModal: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  scrollContent: {
    paddingHorizontal: responsivePadding(16),
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    padding: responsivePadding(16),
    borderTopLeftRadius: responsiveRadius(16),
    borderTopRightRadius: responsiveRadius(16),
    // marginTop: 'auto',
  },
  visible: {
    display: 'flex',
  },
  hidden: {
    display: 'none',
  },
  modalTitle: {
    fontSize: responsiveWidth(18),
    fontWeight: 'bold',
    marginBottom: responsivePadding(16),
    textAlign: 'center',
    color: theme.colors.text,
    // marginTop: responsivePadding(16),
  },
  filterCard: {
    backgroundColor: theme.colors.background,
    borderRadius: responsiveRadius(12),
    padding: responsivePadding(12),
    marginBottom: responsivePadding(16),
    elevation: theme.card.elevation,
    shadowColor: theme.card.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: responsiveRadius(8),
  },
  filterLabel: {
    fontSize: responsiveWidth(14),
    fontWeight: 'bold',
    marginBottom: responsivePadding(8),
  },
  slider: {
    width: '100%',
    height: 40,
    marginTop: 10,
    marginBottom: 10,
  },
  filterValue: {
    textAlign: 'center',
    marginVertical: responsivePadding(8),
  },
  filterOption: {
    padding: responsivePadding(8),
    borderWidth: 1,
    borderColor: theme.colors.placeholder,
    borderRadius: responsiveRadius(8),
    marginHorizontal: responsivePadding(4),
  },
  selectedFilterOption: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterOptionText: {
    color: theme.colors.text,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: responsivePadding(6),
    marginBottom: responsivePadding(35),
    paddingHorizontal: responsivePadding(16),
  },
  applyButton: {
    backgroundColor: theme.colors.primary,
    padding: responsivePadding(12),
    borderRadius: responsiveRadius(8),
    flex: 1,
    marginRight: responsivePadding(8),
    alignItems: 'center',
  },
  closeButton: {
    backgroundColor: theme.colors.error,
    padding: responsivePadding(12),
    borderRadius: responsiveRadius(8),
    flex: 1,
    marginLeft: responsivePadding(8),
    alignItems: 'center',
  },
  buttonText: {
    color: theme.colors.surface,
    fontWeight: 'bold',
  },
});

export default FilterModal;
