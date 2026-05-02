import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { View, Text, ScrollView, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { addSpecification, getBrands, getReferenceData, updateSpecification, deleteSpecification } from '../../../../api/productApi';
import theme from '../../../helpers/theme';
import { styles } from '../styles/AddProductScreen.styles';
import BrandList from '../components/BrandList';
import SpecificationList from '../components/SpecificationList';

const AddProductScreen = () => {
  
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [brands, setBrands] = useState([]);
  const [ramSizes, setRamSizes] = useState([]);
  const [storageSizes, setStorageSizes] = useState([]);
  const [screenSizes, setScreenSizes] = useState([]);
  const [batteryCapacities, setBatteryCapacities] = useState([]);
  const [conditions, setConditions] = useState([]);
  const [modelNames, setModelNames] = useState([]);
  const [launchDates, setLaunchDates] = useState([]);
  const [colorOptions, setColorOptions] = useState([]);
  const [inTheBox, setInTheBoxItems] = useState([]);
  const [formFactor, setFormFactors] = useState([]);
  const [PaymentMethods, setPaymentMethods] = useState([]);
  const [ramType, setRamTypes] = useState([]);
  const [expandableUpTo, setExpandableStorageSizes] = useState([]);
  const [memoryCardSlotType, setMemoryCardSlotTypes] = useState([]);
  const [storageType, setStorageTypes] = useState([]);
  const [processorBrand, setProcessorBrands] = useState([]);
  const [processorTypes, setProcessorTypes] = useState([]);
  const [coreTypes, setCoreTypes] = useState([]);
  const [clockSpeeds, setClockSpeeds] = useState([]);
  const [gpus, setGpus] = useState([]);
  const [mainLenses, setMainLenses] = useState([]);
  const [ultraWideLenses, setUltraWideLenses] = useState([]);
  const [additionalLenses, setAdditionalLenses] = useState([]);
  const [features, setFeatures] = useState([]);
  const [videoRecordings, setVideoRecordings] = useState([]);
  const [batteryTypes, setBatteryTypes] = useState([]);
  const [chargingSpeeds, setChargingSpeeds] = useState([]);
  const [resolutions, setResolutions] = useState([]);
  const [aspectRatios, setAspectRatios] = useState([]);
  const [displayType, setDisplayTypes] = useState([]);
  const [refreshRate, setRefreshRates] = useState([]);
  const [notchType, setNotchTypes] = useState([]);
  const [touchSamplingRates, setTouchSamplingRates] = useState([]);
  const [screenGlassTypes, setScreenGlassTypes] = useState([]);
  const [simTypes, setSimTypes] = useState([]);
  const [networkSupport, setNetworkSupports] = useState([]);
  const [wifiVersions, setWifiVersions] = useState([]);
  const [bluetoothVersions, setBluetoothVersions] = useState([]);
  const [biometrics, setBiometrics] = useState([]);
  const [otherUnlockMethods, setOtherUnlockMethods] = useState([]);
  const [dimensions, setDimensions] = useState([]);
  const [weight, setWeights] = useState([]);
  const [material, setMaterials] = useState([]);
  const [buildType, setBuildTypes] = useState([]);
  const [ipRating, setIpRatings] = useState([]);
  const [android, setAndroidVersions] = useState([]);
  const [ios, setIosVersions] = useState([]);
  const scrollViewRef = useRef(null);
  const [showScrollButtons, setShowScrollButtons] = useState(false);

  // Optimize data loading by batching updates
  const updateAllSpecifications = useCallback((referenceData) => {
    const updates = {
      modelNames: referenceData.modelNames || [],
      launchDates: referenceData.launchDates || [],
      colorOptions: referenceData.colorOptions || [],
      inTheBox: referenceData.inTheBox || [],
      formFactor: referenceData.formFactor || [],
      PaymentMethods: referenceData.PaymentMethods || [],
      ramType: referenceData.ramType || [],
      ramSizes: referenceData.ramSizes || [],
      storageType: referenceData.storageType || [],
      storageSizes: referenceData.storageSizes || [],
      expandableUpTo: referenceData.expandableUpTo || [],
      memoryCardSlotType: referenceData.memoryCardSlotType || [],
      processorBrand: referenceData.processorBrand || [],
      processorTypes: referenceData.processorTypes || [],
      coreTypes: referenceData.coreTypes || [],
      clockSpeeds: referenceData.clockSpeeds || [],
      gpus: referenceData.gpus || [],
      mainLenses: referenceData.mainLenses || [],
      ultraWideLenses: referenceData.ultraWideLenses || [],
      additionalLenses: referenceData.additionalLenses || [],
      features: referenceData.features || [],
      videoRecordings: referenceData.videoRecordings || [],
      batteryTypes: referenceData.batteryTypes || [],
      batteryCapacities: referenceData.batteryCapacities || [],
      chargingSpeeds: referenceData.chargingSpeeds || [],
      screenSizes: referenceData.screenSizes || [],
      resolutions: referenceData.resolutions || [],
      aspectRatios: referenceData.aspectRatios || [],
      displayType: referenceData.displayType || [],
      refreshRate: referenceData.refreshRate || [],
      notchType: referenceData.notchType || [],
      touchSamplingRates: referenceData.touchSamplingRates || [],
      screenGlassTypes: referenceData.screenGlassTypes || [],
      simTypes: referenceData.simTypes || [],
      networkSupport: referenceData.networkSupport || [],
      wifiVersions: referenceData.wifiVersions || [],
      bluetoothVersions: referenceData.bluetoothVersions || [],
      biometrics: referenceData.biometrics || [],
      otherUnlockMethods: referenceData.otherUnlockMethods || [],
      dimensions: referenceData.dimensions || [],
      weight: referenceData.weight || [],
      material: referenceData.material || [],
      buildType: referenceData.buildType || [],
      ipRating: referenceData.ipRating || [],
      android: referenceData.android || [],
      ios: referenceData.ios || [],
      conditions: referenceData.conditions || []
    };

    // Batch all state updates
    Object.entries(updates).forEach(([key, value]) => {
      switch (key) {
        case 'modelNames': setModelNames(value); break;
        case 'launchDates': setLaunchDates(value); break;
        case 'colorOptions': setColorOptions(value); break;
        case 'inTheBox': setInTheBoxItems(value); break;
        case 'formFactor': setFormFactors(value); break;
        case 'PaymentMethods': setPaymentMethods(value); break;
        case 'ramType': setRamTypes(value); break;
        case 'ramSizes': setRamSizes(value); break;
        case 'storageType': setStorageTypes(value); break;
        case 'storageSizes': setStorageSizes(value); break;
        case 'expandableUpTo': setExpandableStorageSizes(value); break;
        case 'memoryCardSlotType': setMemoryCardSlotTypes(value); break;
        case 'processorBrand': setProcessorBrands(value); break;
        case 'processorTypes': setProcessorTypes(value); break;
        case 'coreTypes': setCoreTypes(value); break;
        case 'clockSpeeds': setClockSpeeds(value); break;
        case 'gpus': setGpus(value); break;
        case 'mainLenses': setMainLenses(value); break;
        case 'ultraWideLenses': setUltraWideLenses(value); break;
        case 'additionalLenses': setAdditionalLenses(value); break;
        case 'features': setFeatures(value); break;
        case 'videoRecordings': setVideoRecordings(value); break;
        case 'batteryTypes': setBatteryTypes(value); break;
        case 'batteryCapacities': setBatteryCapacities(value); break;
        case 'chargingSpeeds': setChargingSpeeds(value); break;
        case 'screenSizes': setScreenSizes(value); break;
        case 'resolutions': setResolutions(value); break;
        case 'aspectRatios': setAspectRatios(value); break;
        case 'displayType': setDisplayTypes(value); break;
        case 'refreshRate': setRefreshRates(value); break;
        case 'notchType': setNotchTypes(value); break;
        case 'touchSamplingRates': setTouchSamplingRates(value); break;
        case 'screenGlassTypes': setScreenGlassTypes(value); break;
        case 'simTypes': setSimTypes(value); break;
        case 'networkSupport': setNetworkSupports(value); break;
        case 'wifiVersions': setWifiVersions(value); break;
        case 'bluetoothVersions': setBluetoothVersions(value); break;
        case 'biometrics': setBiometrics(value); break;
        case 'otherUnlockMethods': setOtherUnlockMethods(value); break;
        case 'dimensions': setDimensions(value); break;
        case 'weight': setWeights(value); break;
        case 'material': setMaterials(value); break;
        case 'buildType': setBuildTypes(value); break;
        case 'ipRating': setIpRatings(value); break;
        case 'android': setAndroidVersions(value); break;
        case 'ios': setIosVersions(value); break;
        case 'conditions': setConditions(value); break;
      }
    });
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [brandsData, referenceData] = await Promise.all([
          getBrands(),
          getReferenceData()
        ]);
        setBrands(brandsData);
        updateAllSpecifications(referenceData);
        setLoading(false);
      } catch (error) {
        Alert.alert('Error', 'Failed to load data');
        setLoading(false);
      }
    };
    loadData();
  }, [updateAllSpecifications]);

  // Memoize specification data to prevent unnecessary re-renders
  const specificationData = useMemo(() => [
    { title: 'Model Names', data: modelNames, type: 'modelName' },
    { title: 'Launch Dates', data: launchDates, type: 'launchDate' },
    { title: 'Color Options', data: colorOptions, type: 'colorOption' },
    { title: 'In The Box Items', data: inTheBox, type: 'inTheBox' },
    { title: 'Form Factors', data: formFactor, type: 'formFactor' },
    { title: 'Payment Methods', data: PaymentMethods, type: 'PaymentMethods' },
    { title: 'RAM Types', data: ramType, type: 'ramType' },
    { title: 'RAM Sizes', data: ramSizes, type: 'ram' },
    { title: 'Storage Types', data: storageType, type: 'storageType' },
    { title: 'Internal Storage', data: storageSizes, type: 'internalStorage' },
    { title: 'Expandable Storage', data: expandableUpTo, type: 'expandableStorage' },
    { title: 'Memory Card Slot Types', data: memoryCardSlotType, type: 'memoryCardSlotType' },
    { title: 'Processor Brands', data: processorBrand, type: 'processorBrand' },
    { title: 'Processor Types', data: processorTypes, type: 'processorTypes' },
    { title: 'Core Types', data: coreTypes, type: 'coreType' },
    { title: 'Clock Speeds', data: clockSpeeds, type: 'clockSpeed' },
    { title: 'GPUs', data: gpus, type: 'gpu' },
    { title: 'Main Lenses', data: mainLenses, type: 'mainLens' },
    { title: 'Ultra Wide Lenses', data: ultraWideLenses, type: 'ultraWideLens' },
    { title: 'Additional Lenses', data: additionalLenses, type: 'additionalLens' },
    { title: 'Camera Features', data: features, type: 'feature' },
    { title: 'Video Recording', data: videoRecordings, type: 'videoRecording' },
    { title: 'Battery Types', data: batteryTypes, type: 'batteryType' },
    { title: 'Battery Capacities', data: batteryCapacities, type: 'batteryCapacity' },
    { title: 'Charging Speeds', data: chargingSpeeds, type: 'chargingSpeed' },
    { title: 'Screen Sizes', data: screenSizes, type: 'screenSize' },
    { title: 'Resolutions', data: resolutions, type: 'resolution' },
    { title: 'Aspect Ratios', data: aspectRatios, type: 'aspectRatio' },
    { title: 'Display Types', data: displayType, type: 'displayType' },
    { title: 'Refresh Rates', data: refreshRate, type: 'refreshRate' },
    { title: 'Notch Types', data: notchType, type: 'notchType' },
    { title: 'Touch Sampling Rates', data: touchSamplingRates, type: 'touchSamplingRate' },
    { title: 'Screen Glass Types', data: screenGlassTypes, type: 'screenGlassType' },
    { title: 'SIM Types', data: simTypes, type: 'simType' },
    { title: 'Network Support', data: networkSupport, type: 'networkSupport' },
    { title: 'WiFi Versions', data: wifiVersions, type: 'wifiVersion' },
    { title: 'Bluetooth Versions', data: bluetoothVersions, type: 'bluetoothVersion' },
    { title: 'Biometrics', data: biometrics, type: 'biometric' },
    { title: 'Other Unlock Methods', data: otherUnlockMethods, type: 'otherUnlockMethod' },
    { title: 'Dimensions', data: dimensions, type: 'dimension' },
    { title: 'Weights', data: weight, type: 'weight' },
    { title: 'Materials', data: material, type: 'material' },
    { title: 'Build Types', data: buildType, type: 'buildType' },
    { title: 'IP Ratings', data: ipRating, type: 'ipRating' },
    { title: 'Android Versions', data: android, type: 'android' },
    { title: 'iOS Versions', data: ios, type: 'ios' },
    { title: 'Conditions', data: conditions, type: 'condition' }
  ], [modelNames, launchDates, colorOptions, inTheBox, formFactor, PaymentMethods, ramType, ramSizes, storageType, storageSizes, expandableUpTo, memoryCardSlotType, processorBrand, processorTypes, coreTypes, clockSpeeds, gpus, mainLenses, ultraWideLenses, additionalLenses, features, videoRecordings, batteryTypes, batteryCapacities, chargingSpeeds, screenSizes, resolutions, aspectRatios, displayType, refreshRate, notchType, touchSamplingRates, screenGlassTypes, simTypes, networkSupport, wifiVersions, bluetoothVersions, biometrics, otherUnlockMethods, dimensions, weight, material, buildType, ipRating, android, ios, conditions]);

  // Optimize handlers with useCallback
  const handleAddValue = useCallback(async (type, value) => {
    if (!value) return;
    try {
      await addSpecification(type, value);
      const updateState = (setState, data, label) => {
        if (!data.includes(value)) {
          setState([...data, value]);
          Alert.alert(`${label} added`, `"${value}" has been added.`);
        } else {
          Alert.alert(`${label} exists`, `"${value}" is already in the list.`);
        }
      };

      // Add cases for all specification types
      const stateMap = {
        modelName: [setModelNames, modelNames, 'Model Name'],
        launchDate: [setLaunchDates, launchDates, 'Launch Date'],
        colorOption: [setColorOptions, colorOptions, 'Color Option'],
        inTheBox: [setInTheBoxItems, inTheBox, 'In The Box Item'],
        formFactor: [setFormFactors, formFactor, 'Form Factor'],
        paymentMethod: [setPaymentMethods, PaymentMethods, 'Payment Method'],
        ramType: [setRamTypes, ramType, 'RAM Type'],
        ram: [setRamSizes, ramSizes, 'RAM Size'],
        storageType: [setStorageTypes, storageType, 'Storage Type'],
        storage: [setStorageSizes, storageSizes, 'Storage Size'],
        expandableUpTo: [setExpandableStorageSizes, expandableUpTo, 'Expandable Storage'],
        memoryCardSlotType: [setMemoryCardSlotTypes, memoryCardSlotType, 'Memory Card Slot Type'],
        processorBrand: [setProcessorBrands, processorBrand, 'Processor Brand'],
        processorType: [setProcessorTypes, processorTypes, 'Processor Type'],
        coreType: [setCoreTypes, coreTypes, 'Core Type'],
        clockSpeed: [setClockSpeeds, clockSpeeds, 'Clock Speed'],
        gpu: [setGpus, gpus, 'GPU'],
        mainLens: [setMainLenses, mainLenses, 'Main Lens'],
        ultraWideLens: [setUltraWideLenses, ultraWideLenses, 'Ultra Wide Lens'],
        additionalLens: [setAdditionalLenses, additionalLenses, 'Additional Lens'],
        feature: [setFeatures, features, 'Feature'],
        videoRecording: [setVideoRecordings, videoRecordings, 'Video Recording'],
        batteryType: [setBatteryTypes, batteryTypes, 'Battery Type'],
        battery: [setBatteryCapacities, batteryCapacities, 'Battery Capacity'],
        chargingSpeed: [setChargingSpeeds, chargingSpeeds, 'Charging Speed'],
        display: [setScreenSizes, screenSizes, 'Screen Size'],
        resolution: [setResolutions, resolutions, 'Resolution'],
        aspectRatio: [setAspectRatios, aspectRatios, 'Aspect Ratio'],
        displayType: [setDisplayTypes, displayType, 'Display Type'],
        refreshRate: [setRefreshRates, refreshRate, 'Refresh Rate'],
        notchType: [setNotchTypes, notchType, 'Notch Type'],
        touchSamplingRate: [setTouchSamplingRates, touchSamplingRates, 'Touch Sampling Rate'],
        screenGlassType: [setScreenGlassTypes, screenGlassTypes, 'Screen Glass Type'],
        simType: [setSimTypes, simTypes, 'SIM Type'],
        networkSupport: [setNetworkSupports, networkSupport, 'Network Support'],
        wifiVersion: [setWifiVersions, wifiVersions, 'WiFi Version'],
        bluetoothVersion: [setBluetoothVersions, bluetoothVersions, 'Bluetooth Version'],
        biometric: [setBiometrics, biometrics, 'Biometric'],
        otherUnlockMethod: [setOtherUnlockMethods, otherUnlockMethods, 'Other Unlock Method'],
        dimension: [setDimensions, dimensions, 'Dimension'],
        weight: [setWeights, weight, 'Weight'],
        material: [setMaterials, material, 'Material'],
        buildType: [setBuildTypes, buildType, 'Build Type'],
        ipRating: [setIpRatings, ipRating, 'IP Rating'],
        androidVersion: [setAndroidVersions, android, 'Android Version'],
        iosVersion: [setIosVersions, ios, 'iOS Version'],
        condition: [setConditions, conditions, 'Condition']
      };

      if (stateMap[type]) {
        const [setState, data, label] = stateMap[type];
        updateState(setState, data, label);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add specification');
    }
  }, [modelNames, launchDates, colorOptions, inTheBox, formFactor, PaymentMethods, ramType, ramSizes, storageType, storageSizes, expandableUpTo, memoryCardSlotType, processorBrand, processorTypes, coreTypes, clockSpeeds, gpus, mainLenses, ultraWideLenses, additionalLenses, features, videoRecordings, batteryTypes, batteryCapacities, chargingSpeeds, screenSizes, resolutions, aspectRatios, displayType, refreshRate, notchType, touchSamplingRates, screenGlassTypes, simTypes, networkSupport, wifiVersions, bluetoothVersions, biometrics, otherUnlockMethods, dimensions, weight, material, buildType, ipRating, android, ios, conditions]);

  // Brand CRUD handlers
  const handleBrandsChange = (updatedBrands) => setBrands(updatedBrands);

  const handleEditSpec = useCallback(async (type, oldValue, newValue) => {
    try {
      await updateSpecification(type, oldValue, newValue);
      const updateState = (setState, currentData) => {
        const updatedData = currentData.map(item => item === oldValue ? newValue : item);
        setState(updatedData);
      };

      const stateMap = {
        modelName: [setModelNames, modelNames],
        launchDate: [setLaunchDates, launchDates],
        colorOption: [setColorOptions, colorOptions],
        inTheBox: [setInTheBoxItems, inTheBox],
        formFactor: [setFormFactors, formFactor],
        paymentMethod: [setPaymentMethods, PaymentMethods],
        ramType: [setRamTypes, ramType],
        ram: [setRamSizes, ramSizes],
        storageType: [setStorageTypes, storageType],
        storage: [setStorageSizes, storageSizes],
        expandableUpTo: [setExpandableStorageSizes, expandableUpTo],
        memoryCardSlotType: [setMemoryCardSlotTypes, memoryCardSlotType],
        processorBrand: [setProcessorBrands, processorBrand],
        processorType: [setProcessorTypes, processorTypes],
        coreType: [setCoreTypes, coreTypes],
        clockSpeed: [setClockSpeeds, clockSpeeds],
        gpu: [setGpus, gpus],
        mainLens: [setMainLenses, mainLenses],
        ultraWideLens: [setUltraWideLenses, ultraWideLenses],
        additionalLens: [setAdditionalLenses, additionalLenses],
        feature: [setFeatures, features],
        videoRecording: [setVideoRecordings, videoRecordings],
        batteryType: [setBatteryTypes, batteryTypes],
        battery: [setBatteryCapacities, batteryCapacities],
        chargingSpeed: [setChargingSpeeds, chargingSpeeds],
        display: [setScreenSizes, screenSizes],
        resolution: [setResolutions, resolutions],
        aspectRatio: [setAspectRatios, aspectRatios],
        displayType: [setDisplayTypes, displayType],
        refreshRate: [setRefreshRates, refreshRate],
        notchType: [setNotchTypes, notchType],
        touchSamplingRate: [setTouchSamplingRates, touchSamplingRates],
        screenGlassType: [setScreenGlassTypes, screenGlassTypes],
        simType: [setSimTypes, simTypes],
        networkSupport: [setNetworkSupports, networkSupport],
        wifiVersion: [setWifiVersions, wifiVersions],
        bluetoothVersion: [setBluetoothVersions, bluetoothVersions],
        biometric: [setBiometrics, biometrics],
        otherUnlockMethod: [setOtherUnlockMethods, otherUnlockMethods],
        dimension: [setDimensions, dimensions],
        weight: [setWeights, weight],
        material: [setMaterials, material],
        buildType: [setBuildTypes, buildType],
        ipRating: [setIpRatings, ipRating],
        androidVersion: [setAndroidVersions, android],
        iosVersion: [setIosVersions, ios],
        condition: [setConditions, conditions]
      };

      if (stateMap[type]) {
        const [setState, data] = stateMap[type];
        updateState(setState, data);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update specification');
    }
  }, [modelNames, launchDates, colorOptions, inTheBox, formFactor, PaymentMethods, ramType, ramSizes, storageType, storageSizes, expandableUpTo, memoryCardSlotType, processorBrand, processorTypes, coreTypes, clockSpeeds, gpus, mainLenses, ultraWideLenses, additionalLenses, features, videoRecordings, batteryTypes, batteryCapacities, chargingSpeeds, screenSizes, resolutions, aspectRatios, displayType, refreshRate, notchType, touchSamplingRates, screenGlassTypes, simTypes, networkSupport, wifiVersions, bluetoothVersions, biometrics, otherUnlockMethods, dimensions, weight, material, buildType, ipRating, android, ios, conditions]);

  const handleDeleteSpec = useCallback(async (type, value) => {
    try {
      await deleteSpecification(type, value);
      const updateState = (setState, currentData) => {
        const updatedData = currentData.filter(item => item !== value);
        setState(updatedData);
      };

      const stateMap = {
        modelName: [setModelNames, modelNames],
        launchDate: [setLaunchDates, launchDates],
        colorOption: [setColorOptions, colorOptions],
        inTheBox: [setInTheBoxItems, inTheBox],
        formFactor: [setFormFactors, formFactor],
        paymentMethod: [setPaymentMethods, PaymentMethods],
        ramType: [setRamTypes, ramType],
        ram: [setRamSizes, ramSizes],
        storageType: [setStorageTypes, storageType],
        storage: [setStorageSizes, storageSizes],
        expandableUpTo: [setExpandableStorageSizes, expandableUpTo],
        memoryCardSlotType: [setMemoryCardSlotTypes, memoryCardSlotType],
        processorBrand: [setProcessorBrands, processorBrand],
        processorType: [setProcessorTypes, processorTypes],
        coreType: [setCoreTypes, coreTypes],
        clockSpeed: [setClockSpeeds, clockSpeeds],
        gpu: [setGpus, gpus],
        mainLens: [setMainLenses, mainLenses],
        ultraWideLens: [setUltraWideLenses, ultraWideLenses],
        additionalLens: [setAdditionalLenses, additionalLenses],
        feature: [setFeatures, features],
        videoRecording: [setVideoRecordings, videoRecordings],
        batteryType: [setBatteryTypes, batteryTypes],
        battery: [setBatteryCapacities, batteryCapacities],
        chargingSpeed: [setChargingSpeeds, chargingSpeeds],
        display: [setScreenSizes, screenSizes],
        resolution: [setResolutions, resolutions],
        aspectRatio: [setAspectRatios, aspectRatios],
        displayType: [setDisplayTypes, displayType],
        refreshRate: [setRefreshRates, refreshRate],
        notchType: [setNotchTypes, notchType],
        touchSamplingRate: [setTouchSamplingRates, touchSamplingRates],
        screenGlassType: [setScreenGlassTypes, screenGlassTypes],
        simType: [setSimTypes, simTypes],
        networkSupport: [setNetworkSupports, networkSupport],
        wifiVersion: [setWifiVersions, wifiVersions],
        bluetoothVersion: [setBluetoothVersions, bluetoothVersions],
        biometric: [setBiometrics, biometrics],
        otherUnlockMethod: [setOtherUnlockMethods, otherUnlockMethods],
        dimension: [setDimensions, dimensions],
        weight: [setWeights, weight],
        material: [setMaterials, material],
        buildType: [setBuildTypes, buildType],
        ipRating: [setIpRatings, ipRating],
        androidVersion: [setAndroidVersions, android],
        iosVersion: [setIosVersions, ios],
        condition: [setConditions, conditions]
      };

      if (stateMap[type]) {
        const [setState, data] = stateMap[type];
        updateState(setState, data);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to delete specification');
    }
  }, [modelNames, launchDates, colorOptions, inTheBox, formFactor, PaymentMethods, ramType, ramSizes, storageType, storageSizes, expandableUpTo, memoryCardSlotType, processorBrand, processorTypes, coreTypes, clockSpeeds, gpus, mainLenses, ultraWideLenses, additionalLenses, features, videoRecordings, batteryTypes, batteryCapacities, chargingSpeeds, screenSizes, resolutions, aspectRatios, displayType, refreshRate, notchType, touchSamplingRates, screenGlassTypes, simTypes, networkSupport, wifiVersions, bluetoothVersions, biometrics, otherUnlockMethods, dimensions, weight, material, buildType, ipRating, android, ios, conditions]);

  const scrollToTop = () => {
    scrollViewRef.current?.scrollTo({ x: 0, y: 0, animated: true });
  };

  const scrollToBottom = () => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  };

  const handleScroll = (event) => {
    const scrollY = event.nativeEvent.contentOffset.y;
    setShowScrollButtons(scrollY > 50);
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading specifications...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: "#fff" }]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          Product Specifications
        </Text>
        {/* <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddSpecModal(true)}
        >
          <Icon name="plus" size={24} color={theme.colors.text} />
        </TouchableOpacity> */}
      </View>

      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={{backgroundColor: "#fff"}}
        showsVerticalScrollIndicator={true}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        <BrandList brands={brands} onBrandsChange={handleBrandsChange} />
        {specificationData.map((item) => (
          <SpecificationList
            key={item.type}
            title={item.title}
            data={item.data}
            onAdd={(value) => handleAddValue(item.type, value)}
            onDelete={(value) => handleDeleteSpec(item.type, value)}
            onEdit={(oldValue, newValue) => handleEditSpec(item.type, oldValue, newValue)}
          />
        ))}
      </ScrollView>
      {showScrollButtons && (
        <View style={styles.scrollButtonsContainer}>
          <TouchableOpacity 
            style={[styles.scrollButton, styles.scrollButtonTop]} 
            onPress={scrollToTop}
          >
            <Icon name="chevron-up" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.scrollButton, styles.scrollButtonBottom]} 
            onPress={scrollToBottom}
          >
            <Icon name="chevron-down" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default React.memo(AddProductScreen);