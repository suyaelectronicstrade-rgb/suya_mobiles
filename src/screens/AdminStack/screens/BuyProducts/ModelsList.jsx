import React, { useState, useMemo, useCallback } from 'react';
import { View } from 'react-native';
import { DataTable, IconButton, Avatar, Chip, Text } from 'react-native-paper';
import { FlashList } from '@shopify/flash-list';
import FastImage from '@d11/react-native-fast-image';
import { styles } from '../../styles/SellProductMainScreen.styles';
import { brandSeriesMap } from '../../../../helpers/list';
import NoData from '../../../../components/NoData';
import { filterModelsByBrand } from '../../../../utils/modelFilters';

const ModelRow = React.memo(({ model, onModelSelect, onEdit, onDelete }) => (
    <DataTable.Row>
        <DataTable.Cell style={{ flex: 0.4 }}>
            {model.imageUrl ? (
                <FastImage
                    style={{ width: 35, height: 35, borderRadius: 17.5 }}
                    source={{
                        uri: model.imageUrl,
                        priority: FastImage.priority.normal,
                    }}
                    resizeMode={FastImage.resizeMode.contain}
                />
            ) : (
                <Avatar.Icon size={35} icon="phone" />
            )}
        </DataTable.Cell>
        <DataTable.Cell
            onPress={() => onModelSelect(model)}
            style={[styles.dataCell, { flex: 1.0 }]}
        >
            <Text numberOfLines={2} style={{ flex: 1 }}>
                {model.name}
            </Text>
        </DataTable.Cell>
        <DataTable.Cell numeric style={{ flex: 0.6 }}>₹{model.basePrice}</DataTable.Cell>
        <DataTable.Cell style={{ flex: 0.8 }}>
            <View style={{ width: '100%', flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' }}>
                <IconButton
                    icon="pencil"
                    size={20}
                    onPress={() => onEdit(model)}
                    style={{ margin: 0 }}
                />
                <IconButton
                    icon="delete"
                    size={20}
                    onPress={() => onDelete(model)}
                    style={{ margin: 0 }}
                />
            </View>
        </DataTable.Cell>
    </DataTable.Row>
));

const ModelsList = React.memo(React.forwardRef(({ models, onModelSelect, onEdit, onDelete, brandName, showFilters = true }, ref) => {
    const [selectedSeries, setSelectedSeries] = useState(null);

    React.useImperativeHandle(ref, () => ({
        resetFilters: () => setSelectedSeries(null)
    }));

    const seriesList = useMemo(() => {
        if (!brandName) return [];
        if (brandSeriesMap[brandName]) return brandSeriesMap[brandName];
        const found = Object.keys(brandSeriesMap).find(
            key => brandName.toLowerCase().includes(key.toLowerCase())
        );
        return found ? brandSeriesMap[found] : [];
    }, [brandName]);

    const filteredModels = useMemo(() => {
        if (!models.length) return [];
        let list = models;
        if (showFilters && selectedSeries) {
            list = filterModelsByBrand(models, brandName, selectedSeries);
        }
        return list;
    }, [models, selectedSeries, brandName, showFilters]);

    const onSelectSeries = (series) =>
        setSelectedSeries(prev => (prev === series ? null : series));

    const renderItem = useCallback(({ item }) => (
        <ModelRow
            model={item}
            onModelSelect={onModelSelect}
            onEdit={onEdit}
            onDelete={onDelete}
        />
    ), [onModelSelect, onEdit, onDelete]);

    return (
        <View style={{ flex: 1 }}>
            {showFilters && seriesList.length > 0 && (
                <View style={styles.seriesChipsOuterContainer}>
                    <View style={styles.seriesChipsContainer}>
                        {seriesList.map(series => (
                            <Chip
                                key={series}
                                style={[
                                    styles.chip,
                                    selectedSeries === series && styles.chipSelected
                                ]}
                                onPress={() => onSelectSeries(series)}
                            >
                                <View style={styles.chipContentContainer}>
                                    <Text
                                        style={[
                                            styles.chipText,
                                            selectedSeries === series && styles.chipTextSelected
                                        ]}
                                        numberOfLines={1}
                                    >
                                        {series}
                                    </Text>
                                </View>
                            </Chip>
                        ))}
                    </View>
                </View>
            )}

            {filteredModels.length > 0 ? (
                <DataTable style={{ flex: 1 }}>
                    <DataTable.Header>
                        <DataTable.Title style={{ flex: 0.4 }}>Image</DataTable.Title>
                        <DataTable.Title style={{ flex: 1.0 }}>Model Name</DataTable.Title>
                        <DataTable.Title numeric style={{ flex: 0.6 }}>Base Price</DataTable.Title>
                        <DataTable.Title numeric style={{ flex: 0.8 }}>Actions</DataTable.Title>
                    </DataTable.Header>

                    <FlashList
                        data={filteredModels}
                        renderItem={renderItem}
                        estimatedItemSize={60}
                        keyExtractor={item => item.id}
                        contentContainerStyle={{ paddingBottom: 100 }}
                    />
                </DataTable>
            ) : (
                <NoData
                    message={selectedSeries
                        ? `No models found in ${selectedSeries}`
                        : "No models available for this brand"
                    }
                    icon="phone-off"
                />
            )}
        </View>
    );
}));

ModelsList.displayName = 'ModelsList';

export default ModelsList;