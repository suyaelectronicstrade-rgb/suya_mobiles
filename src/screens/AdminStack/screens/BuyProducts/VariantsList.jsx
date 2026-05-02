import React, { useCallback } from 'react';
import { View } from 'react-native';
import { DataTable, IconButton } from 'react-native-paper';
import { FlashList } from '@shopify/flash-list';
import { styles } from '../../styles/SellProductMainScreen.styles';

const VariantRow = React.memo(({ variant, onVariantSelect, onEdit, onDelete }) => (
    <DataTable.Row>
        <DataTable.Cell onPress={() => onVariantSelect(variant)} style={{ flex: 1 }}>
            {variant.ram}
        </DataTable.Cell>
        <DataTable.Cell style={{ flex: 1 }}>
            {variant.storage}
        </DataTable.Cell>
        <DataTable.Cell numeric style={{ flex: 0.9 }}>₹{variant.basePrice}</DataTable.Cell>
        <DataTable.Cell numeric style={{ flex: 0.9 }}>₹{variant.minPrice || 0}</DataTable.Cell>
        <DataTable.Cell style={{ flex: 1, justifyContent: 'flex-end' }}>
            <View style={{ width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' }}>
                <IconButton
                    icon="pencil"
                    size={20}
                    onPress={() => onEdit(variant)}
                    style={{ margin: 0 }}
                />
                <IconButton
                    icon="delete"
                    size={20}
                    onPress={() => onDelete(variant)}
                    style={{ margin: 0 }}
                />
            </View>
        </DataTable.Cell>
    </DataTable.Row>
));

const VariantsList = ({ variants, onVariantSelect, onEdit, onDelete }) => {
    const renderItem = useCallback(({ item }) => (
        <VariantRow
            variant={item}
            onVariantSelect={onVariantSelect}
            onEdit={onEdit}
            onDelete={onDelete}
        />
    ), [onVariantSelect, onEdit, onDelete]);

    return (
        <View style={{ flex: 1 }}>
            <DataTable style={{ flex: 1 }}>
                <DataTable.Header>
                    <DataTable.Title style={{ flex: 1 }}>RAM</DataTable.Title>
                    <DataTable.Title style={{ flex: 1 }}>Storage</DataTable.Title>
                    <DataTable.Title numeric style={{ flex: 0.9 }}>Base</DataTable.Title>
                    <DataTable.Title numeric style={{ flex: 0.9 }}>Min</DataTable.Title>
                    <DataTable.Title numeric style={{ flex: 1 }}>Actions</DataTable.Title>
                </DataTable.Header>

                <FlashList
                    data={variants}
                    renderItem={renderItem}
                    estimatedItemSize={50}
                    keyExtractor={item => item.id}
                    contentContainerStyle={{ paddingBottom: 100 }}
                />
            </DataTable>
        </View>
    );
};

export default VariantsList;