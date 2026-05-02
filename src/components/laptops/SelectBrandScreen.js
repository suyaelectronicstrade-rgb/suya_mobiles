import React from 'react';
import { View, FlatList, StyleSheet, Text } from 'react-native';
import BrandCard from '../common/BrandCard';
import theme from '../../helpers/theme';
import { responsiveWidth, responsiveHeight, responsivePadding, responsiveMargin, responsiveRadius } from '../../helpers/responsiveStyles';
import CView from '../common/CView';

const brands = [
    { name: 'HP', image: require('../../assets/images/images/hp.png') },
    { name: 'Dell', image: require('../../assets/images/images/dell.png') },
    { name: 'Lenovo', image: require('../../assets/images/images/lenovo.png') },
    { name: 'Acer', image: require('../../assets/images/images/acer.png') },
    { name: 'Asus', image: require('../../assets/images/images/asus.png') },
    { name: 'Apple', image: require('../../assets/images/images/apple.png') },
    { name: 'MSI', image: require('../../assets/images/images/msi.png') },
    { name: 'Samsung', image: require('../../assets/images/images/samsung.png') },
];

export default function SelectBrandScreen({ navigation }) {
    const handleBrandPress = (brand) => {
        navigation.navigate('SelectModelScreen', { brand: brand.name });
    };

    return (
        <CView edges={['top', 'bottom']} style={styles.container}>
            <Text style={styles.title}>Select Laptop Brand</Text>
            <FlatList
                data={brands}
                keyExtractor={(item) => item.name}
                renderItem={({ item }) => (
                    <BrandCard
                        brand={item}
                        onPress={() => handleBrandPress(item)}
                        style={styles.brandCard}
                        imageStyle={styles.brandLogo}
                    />
                )}
                numColumns={2}
                columnWrapperStyle={styles.columnWrapper}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                style={styles.list}
            />
        </CView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: responsivePadding(16), backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' },
    title: { fontSize: responsiveWidth(20), fontWeight: 'bold', marginBottom: responsiveMargin(10), textAlign: 'center', color: theme.colors.text.primary },
    listContent: { paddingBottom: responsivePadding(16) },
    columnWrapper: { justifyContent: 'space-between' },
    brandCard: { marginBottom: responsiveMargin(16) },
    brandLogo: {},
    list: {
        width: '100%',
        borderRadius: responsiveRadius(16),
        marginHorizontal: responsiveMargin(16),
        marginVertical: responsiveMargin(16),
    }
});
