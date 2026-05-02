import React, { useCallback } from 'react';
import { View } from 'react-native';
import { DataTable, IconButton } from 'react-native-paper';
import { FlashList } from '@shopify/flash-list';
import { styles } from '../../styles/SellProductMainScreen.styles';

const BrandRow = React.memo(({ brand, onBrandSelect, onEdit, onDelete }) => (
    <DataTable.Row>
        <DataTable.Cell
            onPress={() => onBrandSelect(brand)}
            style={styles.dataCell}
        >
            {brand.name}
        </DataTable.Cell>
        <DataTable.Cell numeric>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
                <IconButton
                    icon="pencil"
                    size={20}
                    onPress={() => onEdit(brand)}
                />
                <IconButton
                    icon="delete"
                    size={20}
                    onPress={() => onDelete(brand)}
                />
            </View>
        </DataTable.Cell>
    </DataTable.Row>
));

const BrandsList = ({ brands, onBrandSelect, onEdit, onDelete }) => {
    const renderItem = useCallback(({ item }) => (
        <BrandRow
            brand={item}
            onBrandSelect={onBrandSelect}
            onEdit={onEdit}
            onDelete={onDelete}
        />
    ), [onBrandSelect, onEdit, onDelete]);

    return (
        <View style={{ flex: 1 }}>
            <DataTable style={{ flex: 1 }}>
                <DataTable.Header>
                    <DataTable.Title>Brand Name</DataTable.Title>
                    <DataTable.Title numeric>Actions</DataTable.Title>
                </DataTable.Header>

                <FlashList
                    data={brands}
                    renderItem={renderItem}
                    estimatedItemSize={50}
                    keyExtractor={item => item.id}
                    contentContainerStyle={{ paddingBottom: 100 }}
                />
            </DataTable>
        </View>
    );
};

export default BrandsList;