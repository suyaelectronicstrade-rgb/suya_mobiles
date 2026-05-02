import { StyleSheet } from "react-native";
import theme from "../helpers/theme";
import { responsivePadding, responsiveWidth } from "../helpers/responsiveStyles";

export const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
      paddingTop: 20,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      marginBottom: 20,
    },
    title: {
      fontSize: responsiveWidth(22),
      fontWeight: 'bold',
      flex: 1,
      textAlign: 'center',
      color: theme.colors.primary,
    },
    listContent: {
      paddingHorizontal: 16,
      paddingBottom: 80, // Space for bottom button
    },
    card: {
      borderRadius: 8,
      marginBottom: 16,
      backgroundColor: theme.colors.surface,
      overflow: 'hidden',
    },
    selectedCard: {
      borderWidth: 1,
      borderColor: theme.colors.primary,
    },
    cardContent: {
      flexDirection: 'row',
      padding: 12,
    },
    radioSection: {
      marginRight: 8,
      justifyContent: 'center',
    },
    addressSection: {
      flex: 1,
    },
    addressHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    name: {
      fontSize: responsiveWidth(16),
      fontWeight: 'bold',
      marginBottom: 0,
    },
    addressTypeTag: {
      backgroundColor: theme.colors.primaryLight || '#E3F2FD',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 12,
    },
    addressTypeText: {
      fontSize: responsiveWidth(12),
      color: theme.colors.primary,
    },
    address: {
      fontSize: responsiveWidth(14),
      marginVertical: 2,
    },
    landmark: {
      fontSize: responsiveWidth(14),
      fontStyle: 'italic',
      color: theme.colors.textSecondary,
      marginVertical: 2,
    },
    pincode: {
      fontSize: responsiveWidth(14),
      marginTop: 4,
    },
    mobile: {
      fontSize: responsiveWidth(14),
      color: theme.colors.textSecondary,
      marginTop: 4,
    },
    cardActions: {
      justifyContent: 'center',
      borderTopWidth: 1,
      borderTopColor: '#F0F0F0',
      paddingVertical: 4,
    },
    actionButton: {
      flex: 1,
      margin: 0,
    },
    actionButtonLabel: {
      fontSize: responsiveWidth(14),
    },
    deleteButton: {
      color: theme.colors.error || '#D32F2F',
    },
    actionDivider: {
      width: 1,
      height: '80%',
      backgroundColor: '#F0F0F0',
    },
    emptyStateContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 80,
      paddingBottom: 20,
    },
    emptyText: {
      fontSize: responsiveWidth(16),
      color: theme.colors.textSecondary,
      marginBottom: 20,
    },
    addButton: {
      borderRadius: 30,
      paddingVertical: 8,
      paddingHorizontal: 16,
    },
    addButtonLabel: {
      fontSize: responsiveWidth(16),
    },
    addAddressCard: {
      borderRadius: 8,
      marginTop: 8,
      marginBottom: 16,
      borderStyle: 'dashed',
      borderWidth: 1,
      borderColor: theme.colors.textSecondary,
      backgroundColor: theme.colors.surface,
    },
    addAddressContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
    },
    addAddressText: {
      fontSize: responsiveWidth(16),
      color: theme.colors.primary,
      fontWeight: '500',
    },
    fab: {
      position: 'absolute',
      right: 16,
      bottom: 20,
      backgroundColor: theme.colors.primary,
    },
    modalContainer: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      padding: responsivePadding(16),
    },
    modalCard: {
      padding: 0,
      borderRadius: 12,
      maxHeight: '90%',
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: '#F0F0F0',
    },
    modalTitle: {
      fontSize: responsiveWidth(18),
      textAlign: 'center',
      flex: 1,
      marginRight: 48, // Balancing space for the close button
    },
    formContainer: {
      padding: 16,
      maxHeight: '70%',
    },
    input: {
      marginBottom: 12,
      backgroundColor: theme.colors.surface,
    },
    rowInputs: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    rowInput: {
      width: '48%',
    },
    addressTypeLabel: {
      fontSize: responsiveWidth(14),
      marginTop: 8,
      marginBottom: 8,
      fontWeight: '500',
      color: theme.colors.text,
    },
    addressTypeOptions: {
      flexDirection: 'row',
      marginBottom: 16,
    },
    addressTypeButton: {
      paddingVertical: 8,
      paddingHorizontal: 20,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.colors.textSecondary,
      marginRight: 12,
    },
    addressTypeButtonSelected: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    addressTypeButtonText: {
      color: theme.colors.textSecondary,
      fontSize: responsiveWidth(14),
    },
    addressTypeButtonTextSelected: {
      color: '#FFF',
    },
    modalButtons: {
      borderTopWidth: 1,
      borderTopColor: '#F0F0F0',
      paddingVertical: 12,
      justifyContent: 'space-around',
    },
    modalButton: {
      flex: 1,
      margin: 8,
      borderRadius: 4,
    },
    proceedButtonContainer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: theme.colors.surface,
      padding: 16,
      elevation: 8,
      borderTopWidth: 1,
      borderTopColor: '#F0F0F0',
    },
    proceedButton: {
      borderRadius: 10,
      paddingVertical: 8,
    },
  });