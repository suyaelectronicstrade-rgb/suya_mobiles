import React, { useState, useEffect } from 'react';
import { View, FlatList, Modal, Alert, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Card, Title, Paragraph, Button, FAB, TextInput, IconButton, RadioButton } from 'react-native-paper';
import theme from '../helpers/theme';
import { responsiveWidth } from '../helpers/responsiveStyles';
import { styles } from './AddressScreen.styles';
import {
  addUserAddress,
  updateUserAddress,
  deleteUserAddress,
  subscribeToUserAddresses,
  getCurrentUser
} from '../../api/authApi';
import { validateServiceablePincode } from '../../api/locationApi';
import { useDispatch } from 'react-redux';
import { setOrderDetails } from '../redux/authSlice';

const AddressScreen = ({ navigation }) => {

  const [addresses, setAddresses] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newAddress, setNewAddress] = useState({
    name: '',
    mobile: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    addressType: 'Home',
  });
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [pincodeValidating, setPincodeValidating] = useState(false);
  const dispatch = useDispatch();

  // Fetch current user and setup address subscription
  useEffect(() => {
    const loadUser = async () => {
      const { user } = await getCurrentUser();
      if (user?.uid) {
        setUserId(user.uid);
        // Subscribe to address updates
        const unsubscribe = subscribeToUserAddresses(
          user.uid,
          (updatedAddresses) => {
            setAddresses(updatedAddresses);
            setLoading(false);
          },
          (error) => {
            console.error('Address subscription error:', error);
            setLoading(false);
          }
        );
        return unsubscribe;
      }
    };

    loadUser();
  }, []);

  const handleAddAddress = () => {
    setNewAddress({
      name: '',
      mobile: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      pincode: '',
      addressType: 'Home',
    });
    setEditingAddressId(null);
    setModalVisible(true);
  };

  const validatePincode = async (pincode) => {
    try {
      const { isServiceable, message } = await validateServiceablePincode(pincode);
      if (!isServiceable) {
        Alert.alert('Location Not Serviceable', message);
        return false;
      }
      return true;
    } catch (error) {
      Alert.alert('Error', 'Failed to validate delivery location');
      return false;
    } finally {
      
    }
  };

  const handleSaveAddress = async () => {
    try {
      if (!userId) {
        Alert.alert('Error', 'Please log in to manage addresses');
        return;
      }

      // Validate required fields
      if (!newAddress.name || !newAddress.mobile || !newAddress.addressLine1 || !newAddress.pincode) {
        Alert.alert('Validation Error', 'Please fill all the required fields.');
        return;
      }

      // Validate phone number
      if (newAddress.mobile.length !== 10 || !/^\d+$/.test(newAddress.mobile)) {
        Alert.alert('Invalid Phone Number', 'Please enter a valid 10-digit mobile number');
        return;
      }

      // Validate pincode
      if (newAddress.pincode.length !== 6 || !/^\d+$/.test(newAddress.pincode)) {
        Alert.alert('Invalid Pincode', 'Please enter a valid 6-digit pincode');
        return;
      }

      setLoading(true);

      if (editingAddressId) {
        // Update existing address
        await updateUserAddress(userId, editingAddressId, newAddress);
      } else {
        // Add new address
        await addUserAddress(userId, newAddress);
      }

      setModalVisible(false);
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditAddress = (item) => {
    setNewAddress({
      ...item,
      addressLine1: item.addressLine1 || item.addressLine || '',
      addressLine2: item.addressLine2 || item.landmark || '',
    });
    setEditingAddressId(item.id);
    setModalVisible(true);
  };

  const handleDeleteAddress = async (id) => {
    Alert.alert(
      'Delete Address',
      'Are you sure you want to remove this address?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              setLoading(true);
              await deleteUserAddress(userId, id);
              if (selectedAddress === id) {
                setSelectedAddress(null);
              }
            } catch (error) {
              Alert.alert('Error', error.message);
            } finally {
              setLoading(false);
            }
          },
          style: 'destructive'
        },
      ]
    );
  };

  const handleAddressSelection = (item) => {
    setSelectedAddress(item.id);
  };

  const handleAddressSubmit = async () => {
    if (!selectedAddress) {
      Alert.alert('Select Address', 'Please select a delivery address.');
      return;
    }

    const selected = addresses.find(address => address.id === selectedAddress);

    // Validate pincode before proceeding
    const isPincodeValid = await validatePincode(selected.pincode);
    if (!isPincodeValid) {
      return;
    }

    // Serialize the address object by removing non-serializable fields
    const serializedAddress = {
      id: selected.id,
      name: selected.name,
      mobile: selected.mobile,
      addressLine1: selected.addressLine1,
      addressLine2: selected.addressLine2,
      city: selected.city,
      state: selected.state,
      pincode: selected.pincode,
      addressType: selected.addressType,
    };

    // Dispatch selected address to Redux
    dispatch(setOrderDetails({
      address: serializedAddress
    }));

    navigation.navigate('OrderSummary');
  };

  const renderAddressCard = ({ item }) => {
    const isSelected = selectedAddress === item.id;

    return (
      <Card
        style={[styles.card, isSelected && styles.selectedCard]}
        elevation={isSelected ? 4 : 2}
        onPress={() => handleAddressSelection(item)}
      >
        <View style={styles.cardContent}>
          <View style={styles.radioSection}>
            <RadioButton
              value={item.id}
              status={isSelected ? 'checked' : 'unchecked'}
              onPress={() => handleAddressSelection(item)}
              color={theme.colors.primary}
            />
          </View>

          <View style={styles.addressSection}>
            <View style={styles.addressHeader}>
              <Title style={styles.name}>{item.name}</Title>
              <View style={styles.addressTypeTag}>
                <Text style={styles.addressTypeText}>
                  {item.addressType || 'Home'}
                </Text>
              </View>
            </View>

            <Paragraph style={styles.address}>
              {item.addressLine1 || item.addressLine}
            </Paragraph>

            {(item.addressLine2 || item.landmark) && (
              <Paragraph style={styles.landmark}>
                {item.addressLine2 || item.landmark}
              </Paragraph>
            )}

            {(item.city || item.state) && (
              <Paragraph style={styles.address}>
                {[item.city, item.state].filter(Boolean).join(', ')}
              </Paragraph>
            )}

            <Paragraph style={styles.pincode}>Pincode: {item.pincode}</Paragraph>
            <Paragraph style={styles.mobile}>Mobile: {item.mobile}</Paragraph>
          </View>
        </View>

        <Card.Actions style={styles.cardActions}>
          <Button
            mode="text"
            onPress={() => handleEditAddress(item)}
            style={styles.actionButton}
            labelStyle={styles.actionButtonLabel}
            color={theme.colors.primary}
          >
            Edit
          </Button>
          <View style={styles.actionDivider} />
          <Button
            mode="text"
            onPress={() => handleDeleteAddress(item.id)}
            style={styles.actionButton}
            labelStyle={[styles.actionButtonLabel, styles.deleteButton]}
            color={theme.colors.error || '#D32F2F'}
          >
            Remove
          </Button>
        </Card.Actions>
      </Card>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyStateContainer}>
      <Text style={styles.emptyText}>No addresses available</Text>
      <Button
        mode="contained"
        icon="plus"
        onPress={handleAddAddress}
        style={styles.addButton}
        labelStyle={styles.addButtonLabel}
      >
        Add New Address
      </Button>
    </View>
  );

  const renderAddAddressCard = () => (
    <Card
      style={styles.addAddressCard}
      onPress={handleAddAddress}
    >
      <Card.Content style={styles.addAddressContent}>
        <IconButton
          icon="plus"
          size={responsiveWidth(24)}
          color={theme.colors.primary}
        />
        <Text style={styles.addAddressText}>Add a new address</Text>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Button
          icon="arrow-left"
          mode="text"
          onPress={() => navigation.goBack()}
          color={theme.colors.primary}
        >
          Back
        </Button>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ flex: 1 }} />
      ) : (
        <>
          <FlatList
            data={addresses}
            keyExtractor={item => item.id}
            renderItem={renderAddressCard}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={renderEmptyState}
            ListFooterComponent={addresses.length > 0 ? renderAddAddressCard : null}
          />

          {/* Modal for Add/Edit Address */}
          <Modal
            visible={modalVisible}
            animationType="slide"
            transparent={true}
            onRequestClose={() => setModalVisible(false)}
          >
            <View style={styles.modalContainer}>
              <Card style={styles.modalCard}>
                <View style={styles.modalHeader}>
                  <Title style={styles.modalTitle}>
                    {editingAddressId ? 'Edit Address' : 'Add New Address'}
                  </Title>
                  <IconButton
                    icon="close"
                    size={responsiveWidth(22)}
                    onPress={() => setModalVisible(false)}
                    color={theme.colors.text}
                  />
                </View>

                <ScrollView style={styles.formContainer}>
                  <TextInput
                    label="Full Name *"
                    value={newAddress.name}
                    onChangeText={text => setNewAddress({ ...newAddress, name: text })}
                    style={styles.input}
                  />

                  <TextInput
                    label="Mobile Number *"
                    value={newAddress.mobile}
                    onChangeText={text => setNewAddress({ ...newAddress, mobile: text })}
                    keyboardType="phone-pad"
                    maxLength={10}
                    style={styles.input}
                    right={<TextInput.Affix text="10 digits" />}
                  />

                  <TextInput
                    label="Address Line 1 *"
                    value={newAddress.addressLine1}
                    onChangeText={text => setNewAddress({ ...newAddress, addressLine1: text })}
                    style={styles.input}
                    multiline
                  />

                  <TextInput
                    label="Address Line 2 (Optional)"
                    value={newAddress.addressLine2}
                    onChangeText={text => setNewAddress({ ...newAddress, addressLine2: text })}
                    style={styles.input}
                    multiline
                  />

                  <View style={styles.rowInputs}>
                    <TextInput
                      label="City"
                      value={newAddress.city}
                      onChangeText={text => setNewAddress({ ...newAddress, city: text })}
                      style={[styles.input, styles.rowInput]}
                    />

                    <TextInput
                      label="State"
                      value={newAddress.state}
                      onChangeText={text => setNewAddress({ ...newAddress, state: text })}
                      style={[styles.input, styles.rowInput]}
                    />
                  </View>

                  <TextInput
                    label="Pincode *"
                    value={newAddress.pincode}
                    onChangeText={text => setNewAddress({ ...newAddress, pincode: text })}
                    keyboardType="numeric"
                    maxLength={6}
                    style={styles.input}
                  />

                  <Text style={styles.addressTypeLabel}>Address Type</Text>
                  <View style={styles.addressTypeOptions}>
                    {['Home', 'Work', 'Other'].map(type => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.addressTypeButton,
                          newAddress.addressType === type && styles.addressTypeButtonSelected
                        ]}
                        onPress={() => setNewAddress({ ...newAddress, addressType: type })}
                      >
                        <Text
                          style={[
                            styles.addressTypeButtonText,
                            newAddress.addressType === type && styles.addressTypeButtonTextSelected
                          ]}
                        >
                          {type}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>

                <Card.Actions style={styles.modalButtons}>
                  <Button
                    mode="outlined"
                    onPress={() => setModalVisible(false)}
                    style={styles.modalButton}
                  >
                    Cancel
                  </Button>
                  <Button
                    mode="contained"
                    onPress={handleSaveAddress}
                    style={styles.modalButton}
                  >
                    {editingAddressId ? 'Update' : 'Save Address'}
                  </Button>
                </Card.Actions>
              </Card>
            </View>
          </Modal>

          {/* Floating Add Address Button - Only shown when list is empty */}
          {addresses.length === 0 && (
            <FAB
              style={styles.fab}
              icon="plus"
              onPress={handleAddAddress}
              color="#fff"
            />
          )}

          {/* Proceed Button - Only shown when addresses exist */}
          {addresses.length > 0 && (
            <View style={styles.proceedButtonContainer}>
              <Button
                mode="contained"
                onPress={handleAddressSubmit}
                style={styles.proceedButton}
                disabled={!selectedAddress}
              >
                Deliver to this address
              </Button>
            </View>
          )}
        </>
      )}
    </View>
  );
};

export default AddressScreen;

