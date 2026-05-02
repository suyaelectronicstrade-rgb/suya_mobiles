import { StyleSheet } from "react-native";
import theme from "../../helpers/theme";
import { responsivePadding, responsiveWidth } from "../../helpers/responsiveStyles";

export const styles = StyleSheet.create({
    container: { 
      flex: 1, 
      backgroundColor: theme.colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: responsivePadding(12),
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    backButton: {
      marginRight: 12,
    },
    headerTitle: { 
      fontSize: responsiveWidth(18), 
      fontWeight: 'bold', 
      color: theme.colors.text,
    },
    content: {
      flex: 1,
      padding: responsivePadding(12),
    },
    section: {
      marginBottom: 16,
      backgroundColor: theme.colors.surface,
      borderRadius: 8,
      padding: 12,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    sectionLabel: { 
      marginLeft: 6,
      fontSize: responsiveWidth(16), 
      fontWeight: '600', 
      color: theme.colors.text,
    },
    addressBox: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    addressContent: {
      flex: 1,
    },
    addressName: { 
      fontWeight: 'bold', 
      color: theme.colors.text, 
      fontSize: responsiveWidth(14) 
    },
    addressText: { 
      color: theme.colors.textSecondary, 
      fontSize: responsiveWidth(13),
      marginTop: 2, 
    },
    addressPhone: { 
      color: theme.colors.textSecondary, 
      fontSize: responsiveWidth(13), 
      marginTop: 6 
    },
    changeButton: {
      padding: 6,
    },
    changeButtonText: {
      color: theme.colors.primary,
      fontWeight: '500',
      fontSize: responsiveWidth(14),
    },
    addAddressButton: {
      padding: 10,
      borderWidth: 1,
      borderColor: theme.colors.primary,
      borderRadius: 4,
      alignItems: 'center',
    },
    addAddressText: {
      color: theme.colors.primary,
      fontWeight: '500',
    },
    deliverySection: {
      flexDirection: 'row',
      backgroundColor: theme.colors.surface,
      padding: 12,
      borderRadius: 8,
      marginBottom: 16,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
      alignItems: 'center',
    },
    deliveryInfo: {
      marginLeft: 8,
    },
    deliveryDate: {
      fontWeight: '600',
      fontSize: responsiveWidth(14),
      color: theme.colors.text,
    },
    freeDelivery: {
      color: theme.colors.success,
      fontSize: responsiveWidth(13),
      marginTop: 2,
    },
    itemRow: { 
      flexDirection: 'row', 
      padding: 10, 
      borderBottomWidth: 1, 
      borderBottomColor: theme.colors.border,
      marginBottom: 8,
    },
    itemInfo: { 
      flex: 1,
      marginLeft: 12,
    },
    itemName: { 
      color: theme.colors.text, 
      fontSize: responsiveWidth(14),
      fontWeight: '500', 
    },
    itemVariant: { 
      color: theme.colors.textSecondary, 
      fontSize: responsiveWidth(12),
      marginTop: 4, 
    },
    priceQuantityRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 8,
    },
    itemPrice: { 
      color: theme.colors.text, 
      fontWeight: 'bold', 
      fontSize: responsiveWidth(15),
    },
    itemQuantity: { 
      color: theme.colors.textSecondary, 
      fontSize: responsiveWidth(13),
      backgroundColor: theme.colors.backgroundSecondary,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 12,
    },
    paymentOptions: {
      marginTop: 4,
    },
    paymentOption: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 6,
      marginBottom: 10,
    },
    selectedPaymentOption: {
      borderColor: theme.colors.primary,
      backgroundColor: 'rgba(0, 123, 255, 0.05)',
    },
    paymentRadio: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: theme.colors.primary,
      marginRight: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    paymentRadioSelected: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: theme.colors.primary,
    },
    paymentOptionContent: {
      flex: 1,
    },
    paymentOptionText: {
      fontSize: responsiveWidth(14),
      fontWeight: '500',
      color: theme.colors.text,
    },
    paymentOptionSubtext: {
      fontSize: responsiveWidth(12),
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    morePaymentOptions: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 6,
    },
    morePaymentOptionsText: {
      color: theme.colors.primary,
      fontWeight: '500',
      fontSize: responsiveWidth(14),
      marginRight: 4,
    },
    priceBreakdown: { 
      marginTop: 6 
    },
    priceRow: { 
      flexDirection: 'row', 
      justifyContent: 'space-between', 
      marginBottom: 8 
    },
    priceLabel: { 
      color: theme.colors.textSecondary, 
      fontSize: responsiveWidth(14) 
    },
    priceValue: { 
      color: theme.colors.text, 
      fontSize: responsiveWidth(14) 
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.border,
      marginVertical: 10,
    },
    totalRow: { 
      marginTop: 4,
    },
    totalLabel: { 
      fontWeight: 'bold', 
      fontSize: responsiveWidth(16), 
      color: theme.colors.text 
    },
    totalValue: { 
      fontWeight: 'bold', 
      fontSize: responsiveWidth(16), 
      color: theme.colors.primary 
    },
    productImage: {
      width: 80,
      height: 80,
      borderRadius: 4,
    },
    noDataText: {
      color: theme.colors.error,
      fontSize: responsiveWidth(14),
      marginTop: 4,
    },
    footer: {
      backgroundColor: theme.colors.surface,
      padding: 16,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 4,
    },
    confirmBtn: {
      backgroundColor: theme.colors.primary,
      borderRadius: 8,
      alignItems: 'center',
      paddingVertical: 14,
    },
    confirmBtnText: {
      color: '#ffffff',
      fontWeight: 'bold',
      fontSize: responsiveWidth(16),
    },
    discountText: {
      color: theme.colors.success,
    },
    bottomSpacing: {
      height: 80,
    },
    footerDetails: {
      marginTop: 8,
    },
    totalBelowButton: {
      textAlign: 'center',
      fontSize: responsiveWidth(13),
      color: theme.colors.textSecondary,
    },
    totalValueFooter: {
      fontWeight: 'bold',
      color: theme.colors.text,
    },
    paymentMethodFooter: {
      textAlign: 'center',
      fontSize: responsiveWidth(12),
      color: theme.colors.textSecondary,
      marginTop: 4,
    }
  });