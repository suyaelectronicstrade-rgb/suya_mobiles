import React, { useState, useEffect } from 'react';
import { StyleSheet, FlatList, View, TouchableOpacity, LayoutAnimation, Platform, UIManager, ActivityIndicator } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Icons from 'react-native-vector-icons/MaterialCommunityIcons'
import CView from './common/CView';
import theme from '../helpers/theme';
import { responsiveMargin, responsivePadding, responsiveWidth } from '../helpers/responsiveStyles';
import { getFAQs } from '../../api/productApi';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const FAQScreen = ({ navigation }) => {
    const [expandedId, setExpandedId] = useState(null);
    const [faqs, setFaqs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchFAQs = () => {
        // Simulate API call
        getFAQs()
            .then(response => {
                setFaqs(response);
                setLoading(false);
            })
            .catch(error => {
                console.error('Error fetching FAQs:', error);
                setLoading(false);
            });
    };

    useEffect(() => {
        // Simulate API call
        setTimeout(() => {
            fetchFAQs();
            setLoading(false);
        }, 1500);
    }, []);

    const toggleExpand = (id) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setExpandedId(prevId => (prevId === id ? null : id)); // Accordion behavior
    };

    const renderFAQItem = ({ item }) => {
        const isExpanded = expandedId === item.id;
        return (
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => toggleExpand(item.id)}
                style={[styles.card, isExpanded && styles.activeCard]}
            >
                <View style={styles.row}>
                    <Text style={styles.questionText}>{item.question}</Text>
                    <Icon
                        name={isExpanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                        size={26}
                        color={theme.colors.primary}
                    />
                </View>

                {isExpanded && (
                    <View style={styles.answerContainer}>
                        <Text style={styles.answerText}>{item.answer}</Text>
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <CView style={styles.loaderContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </CView>
        );
    }

    return (
        <CView edges={['top', 'bottom']} style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icons name="arrow-left" size={24} color={theme.colors.primary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>FAQ</Text>
            </View>
            <FlatList
                data={faqs}
                keyExtractor={(item) => item.id}
                renderItem={renderFAQItem}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />
        </CView>
    );
};

export default FAQScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    header: {
        padding: responsivePadding(16),
        backgroundColor: theme.colors.surface,
        flexDirection: 'row',
        alignItems: 'center',
        elevation: 2,
    },
    backButton: {
        marginRight: responsiveMargin(16),
    },
    headerTitle: {
        fontSize: responsiveWidth(20),
        fontWeight: 'bold',
    },
    listContent: {
        padding: responsivePadding(16),
    },
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    card: {
        backgroundColor: theme.colors.surface,
        borderRadius: 14,
        padding: responsivePadding(16),
        marginBottom: 14,
        elevation: 2,
    },
    activeCard: {
        borderColor: theme.colors.primary,
        borderWidth: 1.2,
        elevation: 4,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    questionText: {
        flex: 1,
        fontSize: responsiveWidth(15),
        fontWeight: '600',
        color: theme.colors.textPrimary,
        marginRight: 10,
    },
    answerContainer: {
        marginTop: 10,
    },
    answerText: {
        fontSize: responsiveWidth(13),
        color: theme.colors.textSecondary,
        lineHeight: 20,
    },
});
