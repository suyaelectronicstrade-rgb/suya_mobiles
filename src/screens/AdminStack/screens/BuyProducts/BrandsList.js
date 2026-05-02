import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { Surface } from 'react-native-paper';
import { styles } from '../../styles/SellProductMainScreen.styles';

const BrandsList = ({ brands, onBrandSelect }) => {
    return (
        <ScrollView contentContainerStyle={styles.listContainer}>
            <View style={styles.gridContainer}>
                {brands.map((item) => (
                    <TouchableOpacity key={item.id} onPress={() => onBrandSelect(item)} style={styles.cardWrapper}>
                        <Surface style={styles.brandCard}>
                            <FastImage
                                source={{ uri: item.image , priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable}}
                                style={styles.brandImage}
                                resizeMode="contain"
                            />
                            <Text style={styles.brandName}>{item.name}</Text>
                        </Surface>
                    </TouchableOpacity>
                ))}
            </View>
        </ScrollView>
    );
};

export default BrandsList;
