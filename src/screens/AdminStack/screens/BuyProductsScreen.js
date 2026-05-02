import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ScrollView, KeyboardAvoidingView, ActivityIndicator, ToastAndroid, View, Text } from 'react-native';
import { Appbar, Searchbar, SegmentedButtons } from 'react-native-paper';
import { styles } from '../styles/SellProductMainScreen.styles';
import { DEFAULT_DEFECT_PERCENTAGES } from '../../../helpers/list';
import ModelsList from './BuyProducts/ModelsList';
import VariantsList from './BuyProducts/VariantsList';
import DefectsSection from './BuyProducts/DefectsSection';
import ModelDialog from './BuyProducts/ModelDialog';
import VariantDialog from './BuyProducts/VariantDialog';
import DefectDialog from './BuyProducts/DefectDialog';
import BrandsList from './BuyProducts/BrandsList';
import { getBrands } from '../../../../api/productApi';
import {
    getBrandMobileModelsList, createModelVariant, editModelVariant, deleteModelVariant,
    getModelVariants, getDefaultDefectPercentages, getVariantDefectPercentages,
    updateVariantDefectPercentages, updateAllVariantsDefectPercentages,
    updateAllVariantsMinPrice,
    createBrandMobileModelList,
    editBrandMobileModelList,
    deleteBrandMobileModelList
} from '../../../../api/buyProductsApi';
import {
    getTabletModelsList, createTabletVariant, editTabletVariant, deleteTabletVariant,
    getTabletVariants, getTabletDefaultDefectPercentages, getTabletVariantDefectPercentages,
    updateTabletVariantDefectPercentages, updateAllTabletVariantsDefectPercentages,
    updateAllTabletVariantsMinPrice,
    editTabletModelList,
    createTabletModelList,
    deleteTabletModelList
} from '../../../../api/tabletBuyProductsApi';

const SellProductMainScreen = () => {
    const modelsListRef = useRef();

    // State declarations
    const [isLoading, setIsLoading] = useState(false); // Add this line
    const [brands, setBrands] = useState([]);
    const [models, setModels] = useState([]);
    const [variants, setVariants] = useState([]);

    const [selectedBrand, setSelectedBrand] = useState(null);
    const [selectedModel, setSelectedModel] = useState(null);
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState('brands');
    const [loadingMessage, setLoadingMessage] = useState('');
    const [deviceType, setDeviceType] = useState('mobile');

    // Dialog states
    const [showModelDialog, setShowModelDialog] = useState(false);
    const [showVariantDialog, setShowVariantDialog] = useState(false);
    const [showDefectDialog, setShowDefectDialog] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);

    // Form states
    const [modelName, setModelName] = useState('');
    const [modelBasePrice, setModelBasePrice] = useState('');
    const [modelMinPrice, setModelMinPrice] = useState('');
    const [onRamChange, setOnRamChange] = useState('');
    const [onStorageChange, setOnStorageChange] = useState('');
    const [variantBasePrice, setVariantBasePrice] = useState('');
    const [variantMinPrice, setVariantMinPrice] = useState('');
    const [defectPercentages, setDefectPercentages] = useState({});
    const [modelImage, setModelImage] = useState(null);

    // Fetch brands on component mount
    useEffect(() => {
        const fetchBrands = async () => {
            try {
                setIsLoading(true);
                const brandsData = await getBrands();
                setBrands(brandsData);
            } catch (error) {
                showSnackbar('Error fetching brands: ' + error.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchBrands();
    }, []);

    // Reset models and variants when deviceType changes
    useEffect(() => {
        setModels([]);
        setVariants([]);
        setSelectedModel(null);
        setSelectedVariant(null);
        setViewMode('brands');
    }, [deviceType]);

    // Fetch models when selectedBrand changes
    useEffect(() => {
        if (selectedBrand?.id) {
            (async () => {
                try {
                    setIsLoading(true);
                    const api = getApi();
                    const modelsData = await api.getModels(selectedBrand.id);
                    setModels(Array.isArray(modelsData) ? modelsData : []);
                } catch (error) {
                    console.error('Error fetching models:', error);
                    showSnackbar('Error fetching models: ' + error.message);
                    setModels([]);
                } finally {
                    setIsLoading(false);
                }
            })();
        } else {
            setModels([]);
        }
    }, [selectedBrand, deviceType]);

    // Add fetch variants effect
    useEffect(() => {
        if (selectedModel?.id) {
            const fetchVariants = async () => {
                try {
                    setIsLoading(true);
                    const api = getApi();
                    const variantsData = await api.getVariants(selectedModel.id);
                    setVariants(Array.isArray(variantsData) ? variantsData : []);
                } catch (error) {
                    showSnackbar('Error fetching variants: ' + error.message);
                    setVariants([]);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchVariants();
        } else {
            setVariants([]);
        }
    }, [selectedModel, deviceType]);

    // Add useEffect to fetch default percentages when component mounts
    useEffect(() => {
        const fetchDefaultPercentages = async () => {
            try {
                const defaults = await getApi().getDefaultDefects();
                setDefectPercentages(defaults);
            } catch (error) {
                showSnackbar('Error fetching default percentages: ' + error.message);
            }
        };
        fetchDefaultPercentages();
    }, []);

    // Handle search
    const onChangeSearch = (query) => {
        setSearchQuery(query);
    };

    // Filter and sort data based on search query
    const filteredBrands = useMemo(() => {
        const list = Array.isArray(brands)
            ? brands.filter(brand => brand?.name?.toLowerCase().includes(searchQuery.toLowerCase()))
            : [];
        return [...list].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }, [brands, searchQuery]);

    const filteredModels = useMemo(() => {
        const list = Array.isArray(models)
            ? models.filter(model => {
                if (!model) return false;
                const matchesBrand = selectedBrand ? model.brandId === selectedBrand.id : true;
                const matchesSearch = model.name?.toLowerCase().includes(searchQuery.toLowerCase());
                return matchesBrand && matchesSearch;
            })
            : [];
        return [...list].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }, [models, selectedBrand, searchQuery]);

    const filteredVariants = useMemo(() => {
        const list = Array.isArray(variants)
            ? variants.filter(variant => {
                if (!variant || !selectedModel) return false;
                if (!searchQuery) return true;
                return (
                    variant.ram?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    variant.storage?.toLowerCase().includes(searchQuery.toLowerCase())
                );
            })
            : [];
        // Sort by RAM then Storage for variants
        return [...list].sort((a, b) => {
            const ramComp = (a.ram || '').localeCompare(b.ram || '');
            if (ramComp !== 0) return ramComp;
            return (a.storage || '').localeCompare(b.storage || '');
        });
    }, [variants, selectedModel, searchQuery]);

    // Navigation and selection handlers
    const handleBrandSelect = (brand) => {
        setSelectedBrand(brand);
        setSelectedModel(null);
        setSelectedVariant(null);
        setViewMode('models');
    };

    const handleModelSelect = (model) => {
        setSelectedModel(model);
        setSelectedVariant(null);
        setViewMode('variants');
    };

    const handleVariantSelect = async (variant) => {
        setSelectedVariant(variant);
        try {
            setIsLoading(true);
            let percentages;

            // Try to get variant-specific percentages
            if (variant.id && selectedModel?.id) {
                percentages = await getApi().getVariantDefects(selectedModel.id, variant.id);
            } else if (variant.id && !selectedModel?.id) {
                console.error('handleVariantSelect: selectedModel is missing', { variant: variant.id });
            }

            // If no percentages found, use defaults
            if (!percentages || Object.keys(percentages).length === 0) {
                percentages = await getApi().getDefaultDefects();

                // Update variant with default percentages
                if (variant.id) {
                    await getApi().updateVariantDefects(selectedModel.id, variant.id, percentages);
                }
            }

            setDefectPercentages(percentages || {});
            setViewMode('defects');
        } catch (error) {
            console.error('Error handling variant select:', error);
            showSnackbar('Error fetching defect percentages: ' + error.message);
            setDefectPercentages(DEFAULT_DEFECT_PERCENTAGES);
        } finally {
            setIsLoading(false);
        }
    };

    const goBack = () => {
        if (viewMode === 'models') {
            setSelectedBrand(null);
            setViewMode('brands');
        } else if (viewMode === 'variants') {
            setSelectedModel(null);
            setViewMode('models');
        } else if (viewMode === 'defects') {
            setSelectedVariant(null);
            setViewMode('variants');
        }
    };

    // Dialog handlers
    const openBrandDialog = (edit = false, brand = null) => { };

    const openModelDialog = (edit = false, model = null) => {
        setModelImage(null); // Always clear the image first
        setSelectedModel(edit ? model : null); // Clear or set selected model
        setIsEditMode(edit);
        if (edit && model) {
            setModelName(model.name);
            setModelBasePrice(model.basePrice.toString());
        } else {
            setModelName('');
            setModelBasePrice('');
        }
        setShowModelDialog(true);
    };

    const openVariantDialog = (edit = false, variant = null) => {
        setIsEditMode(edit);
        if (edit && variant) {
            setOnRamChange(variant.ram);
            setOnStorageChange(variant.storage);
            setVariantBasePrice(variant.basePrice.toString());
            setVariantMinPrice(variant.minPrice?.toString() || '');
            setSelectedVariant(variant);
        } else {
            setOnRamChange('');
            setOnStorageChange('');
            setVariantBasePrice('');
            setVariantMinPrice('');
            setSelectedVariant(null);
        }
        setShowVariantDialog(true);
    };

    const openDefectDialog = () => {
        // Make sure defectPercentages is initialized
        if (Object.keys(defectPercentages).length === 0) {
            setDefectPercentages(DEFAULT_DEFECT_PERCENTAGES);
        }
        setShowDefectDialog(true);
    };

    const saveModel = async () => {

        if (!modelName || !modelBasePrice) {
            showSnackbar('Please enter model name and base price');
            return;
        }
        try {
            setLoadingMessage(isEditMode ? 'Updating model...' : 'Creating model...');
            setIsLoading(true);

            // First reset the filters
            if (modelsListRef.current) {
                modelsListRef.current.resetFilters();
            }

            const api = getApi();
            if (isEditMode && selectedModel) {
                await api.editModel(selectedModel.id, {
                    name: modelName,
                    basePrice: modelBasePrice,
                    imageUri: modelImage
                });
                showSnackbar('Model updated successfully');
            } else {
                await api.createModel({
                    brandId: selectedBrand.id,
                    name: modelName,
                    basePrice: modelBasePrice,
                    imageUri: modelImage
                });
                showSnackbar('Model created successfully');
            }
            // Reset filters before refreshing models list
            modelsListRef.current?.resetFilters();
            // Refresh models list
            const modelsData = await api.getModels(selectedBrand.id);
            setModels(modelsData);
            setShowModelDialog(false);
            setModelImage(null);
        } catch (error) {
            showSnackbar('Error saving model: ' + error.message);
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    };

    const saveVariant = async () => {

        if (!onRamChange || !onStorageChange || !variantBasePrice) {
            showSnackbar('Please fill all variant details');
            return;
        }

        try {
            setIsLoading(true);
            const api = getApi();
            if (isEditMode && selectedVariant) {
                await api.editVariant(selectedModel.id, selectedVariant.id, {
                    ram: onRamChange,
                    storage: onStorageChange,
                    basePrice: variantBasePrice,
                    minPrice: variantMinPrice
                });

                // Update minPrice for all variants of this model
                if (variantMinPrice) {
                    await api.updateAllVariantsMinPrice(selectedModel.id, variantMinPrice);
                }

                showSnackbar('Variant updated successfully');
            } else {
                await api.createVariant(selectedModel.id, {
                    ram: onRamChange,
                    storage: onStorageChange,
                    basePrice: variantBasePrice,
                    minPrice: variantMinPrice
                });

                // Update minPrice for all variants of this model (for new variant too)
                if (variantMinPrice) {
                    await api.updateAllVariantsMinPrice(selectedModel.id, variantMinPrice);
                }

                showSnackbar('Variant created successfully');
            }

            // Refresh variants list
            const variantsData = await api.getVariants(selectedModel.id);
            setVariants(variantsData);
            setShowVariantDialog(false);
        } catch (error) {
            showSnackbar('Error saving variant: ' + error.message);
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    };

    const saveDefectPercentages = async (updatedPercentages) => {
        if (!selectedModel?.id) {
            console.error('Save aborted: selectedModel is null', {
                selectedModel,
                selectedVariant: selectedVariant?.id,
                viewMode
            });
            showSnackbar('Error: Context lost. Please select the model again.');
            return;
        }

        try {
            setLoadingMessage('Updating defect percentages for all variants...');
            setIsLoading(true);

            const api = getApi();
            // Update defect percentages for all variants of this model
            await api.updateAllVariantsDefects(
                selectedModel.id,
                updatedPercentages
            );

            // Update defect percentages in state
            setDefectPercentages(updatedPercentages);

            // Update all variants in state with new percentages
            const updatedVariants = variants.map(v => ({
                ...v,
                defectPercentages: updatedPercentages
            }));
            setVariants(updatedVariants);

            showSnackbar('Updated all variants successfully');
            setShowDefectDialog(false);
        } catch (error) {
            console.error('Error saving defect percentages:', error);
            showSnackbar('Error: ' + error.message);
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    };

    const deleteModel = async (model) => {
        // Check if variants exist for this model
        const hasVariants = variants.some(variant => variant.modelId === model.id);
        if (hasVariants) {
            showSnackbar('Cannot delete model with associated variants');
            return;
        }

        try {
            setLoadingMessage('Deleting model...');
            setIsLoading(true);
            const api = getApi();
            await api.deleteModel(model.id);
            showSnackbar('Model deleted successfully');
            // Refresh models list
            const modelsData = await api.getModels(selectedBrand.id);
            setModels(modelsData);
            if (selectedModel && selectedModel.id === model.id) {
                setSelectedModel(null);
                setViewMode('models');
            }
        } catch (error) {
            showSnackbar('Error deleting model: ' + error.message);
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    };

    const deleteVariant = async (variant) => {
        try {
            setLoadingMessage('Deleting variant...');
            setIsLoading(true);
            const api = getApi();
            await api.deleteVariant(selectedModel.id, variant.id);
            showSnackbar('Variant deleted successfully');

            // Refresh variants list
            const variantsData = await api.getVariants(selectedModel.id);
            setVariants(variantsData);

            if (selectedVariant?.id === variant.id) {
                setSelectedVariant(null);
                setViewMode('variants');
            }
        } catch (error) {
            showSnackbar('Error deleting variant: ' + error.message);
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    };

    // Update defect percentage with proper validation
    const updateDefectPercentage = (defectId, value) => {
        setLoadingMessage('Updating defect percentage...');
        setIsLoading(true);
        setDefectPercentages(prev => ({
            ...prev,
            [defectId]: parseInt(value) || 0
        }));
        setIsLoading(false);
        setLoadingMessage('');
    };

    // Snackbar (now only Toast)
    const showSnackbar = (message) => {
        ToastAndroid.show(message, ToastAndroid.SHORT);
    };

    // Add modelImage state handler
    const handleModelImageChange = (uri) => {
        // Accept only string uri
        if (typeof uri === 'string') {
            setModelImage(uri);
        } else if (uri && typeof uri.uri === 'string') {
            setModelImage(uri.uri);
        } else {
            setModelImage(null);
        }
    };

    const resetModelDialog = () => {
        setModelName('');
        setModelBasePrice('');
        setModelImage(null);
        setSelectedModel(null);
        setShowModelDialog(false);
        setIsEditMode(false);
    };

    const resetVariantDialog = () => {
        setOnRamChange('');
        setOnStorageChange('');
        setVariantBasePrice('');
        setVariantMinPrice('');
        setSelectedVariant(null);
        setShowVariantDialog(false);
        setIsEditMode(false);
    };

    const resetDefectDialog = () => {
        setDefectPercentages({ ...DEFAULT_DEFECT_PERCENTAGES });
        setShowDefectDialog(false);
    };

    // Update getApi to include proper error handling
    const getApi = () => {
        const api = deviceType === 'mobile' ? {
            createModel: createBrandMobileModelList,
            editModel: editBrandMobileModelList,
            deleteModel: deleteBrandMobileModelList,
            getModels: getBrandMobileModelsList,
            createVariant: createModelVariant,
            editVariant: editModelVariant,
            deleteVariant: deleteModelVariant,
            getVariants: getModelVariants,
            getDefaultDefects: getDefaultDefectPercentages,
            getVariantDefects: getVariantDefectPercentages,
            updateVariantDefects: updateVariantDefectPercentages,
            updateAllVariantsDefects: updateAllVariantsDefectPercentages,
            updateAllVariantsMinPrice: updateAllVariantsMinPrice
        } : {
            createModel: createTabletModelList,
            editModel: editTabletModelList,
            deleteModel: deleteTabletModelList,
            getModels: getTabletModelsList,
            createVariant: createTabletVariant,
            editVariant: editTabletVariant,
            deleteVariant: deleteTabletVariant,
            getVariants: getTabletVariants,
            getDefaultDefects: getTabletDefaultDefectPercentages,
            getVariantDefects: getTabletVariantDefectPercentages,
            updateVariantDefects: updateTabletVariantDefectPercentages,
            updateAllVariantsDefects: updateAllTabletVariantsDefectPercentages,
            updateAllVariantsMinPrice: updateAllTabletVariantsMinPrice
        };

        // Add error handling wrapper for each API call
        return Object.keys(api).reduce((acc, key) => {
            acc[key] = async (...args) => {
                try {
                    const result = await api[key](...args);
                    // console.log(`API ${key} result:`, result); // Debug log
                    return result;
                } catch (error) {
                    console.error(`API ${key} error:`, error);
                    throw error;
                }
            };
            return acc;
        }, {});
    };

    // Main render
    return (
        <KeyboardAvoidingView style={styles.container}>
            <Appbar.Header>
                {viewMode !== 'brands' && (
                    <Appbar.BackAction onPress={goBack} />
                )}
                <Appbar.Content
                    title={
                        viewMode === 'brands' ? `${deviceType === 'mobile' ? 'Mobile' : 'Tablet'} Brands` :
                            viewMode === 'models' ? `${selectedBrand?.name} Models` :
                                viewMode === 'variants' ? `${selectedModel?.name} Variants` :
                                    `${selectedModel?.name} Defects`
                    }
                    subtitle={
                        viewMode === 'brands' ? `Manage ${deviceType} brands` :
                            viewMode === 'models' ? 'Manage mobile models' :
                                viewMode === 'variants' ? 'Manage mobile variants' :
                                    'Manage defect percentages'
                    }
                />
                {viewMode !== 'defects' && (
                    <Appbar.Action icon="plus" onPress={() => {
                        if (viewMode === 'brands') openBrandDialog();
                        else if (viewMode === 'models') openModelDialog();
                        else if (viewMode === 'variants') openVariantDialog();
                    }} />
                )}
            </Appbar.Header>

            {viewMode === 'brands' && (
                <SegmentedButtons
                    value={deviceType}
                    onValueChange={setDeviceType}
                    buttons={[
                        { value: 'mobile', label: 'Mobile' },
                        { value: 'tablet', label: 'Tablet' },
                    ]}
                    style={styles.segmentedButtons}
                />
            )}

            {viewMode !== 'defects' && (
                <Searchbar
                    placeholder="Search..."
                    onChangeText={onChangeSearch}
                    value={searchQuery}
                    style={styles.searchBar}
                />
            )}

            <View style={styles.contentContainer}>
                {viewMode === 'brands' && (
                    isLoading ? (
                        <ActivityIndicator size="large" style={{ marginTop: 20 }} />
                    ) : (
                        <BrandsList
                            brands={filteredBrands}
                            onBrandSelect={handleBrandSelect}
                        />
                    )
                )}

                {viewMode === 'models' && (
                    <ModelsList
                        ref={modelsListRef}
                        models={filteredModels}
                        onModelSelect={handleModelSelect}
                        onEdit={(model) => {
                            setSelectedModel(model);
                            openModelDialog(true, model);
                        }}
                        onDelete={deleteModel}
                        brandName={selectedBrand?.name}
                        showFilters={deviceType === 'mobile'} // Controls visibility of series filter
                    />
                )}

                {viewMode === 'variants' && (
                    <VariantsList
                        variants={filteredVariants}
                        onVariantSelect={handleVariantSelect}
                        onEdit={(variant) => {
                            setSelectedVariant(variant);
                            openVariantDialog(true, variant);
                        }}
                        onDelete={deleteVariant}
                    />
                )}

                {viewMode === 'defects' && selectedVariant && (
                    <ScrollView>
                        <DefectsSection
                            variant={selectedVariant}
                            model={selectedModel}
                            defectPercentages={defectPercentages}
                            onEditDefects={openDefectDialog}
                        />
                    </ScrollView>
                )}
            </View>

            {/* Model Dialog */}
            <ModelDialog
                visible={showModelDialog}
                isEditMode={isEditMode}
                modelName={modelName}
                modelBasePrice={modelBasePrice}
                modelImage={modelImage}
                existingImageUrl={selectedModel?.imageUrl}
                onModelNameChange={setModelName}
                onModelBasePriceChange={setModelBasePrice}
                onModelImageChange={handleModelImageChange}
                onDismiss={resetModelDialog}
                onSave={saveModel}
                isLoading={isLoading}
                loadingMessage={loadingMessage}
            />

            {/* Variant Dialog */}
            <VariantDialog
                visible={showVariantDialog}
                isEditMode={isEditMode}
                ram={onRamChange}
                storage={onStorageChange}
                basePrice={variantBasePrice}
                minPrice={variantMinPrice}
                onRamChange={setOnRamChange}
                onStorageChange={setOnStorageChange}
                onBasePriceChange={setVariantBasePrice}
                onMinPriceChange={setVariantMinPrice}
                onDismiss={resetVariantDialog}
                onSave={saveVariant}
                isLoading={isLoading}
                loadingMessage={loadingMessage}
            />

            {/* Defect Percentages Dialog */}
            <DefectDialog
                visible={showDefectDialog}
                defectPercentages={defectPercentages}
                onUpdateDefectPercentage={updateDefectPercentage}
                onDismiss={resetDefectDialog}
                onSave={saveDefectPercentages}
                isLoading={isLoading}
                loadingMessage={loadingMessage}
            />

            {/* Loader overlay */}
            {isLoading && (
                <View style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.4)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 9999
                }}>
                    <ActivityIndicator size="large" color="#fff" />
                    {loadingMessage ? (
                        <Text style={{ color: '#fff', marginTop: 16, fontSize: 16 }}>{loadingMessage}</Text>
                    ) : null}
                </View>
            )}
        </KeyboardAvoidingView>
    );
};

export default SellProductMainScreen;