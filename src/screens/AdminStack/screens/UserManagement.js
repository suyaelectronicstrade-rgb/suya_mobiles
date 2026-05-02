import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, Alert, StatusBar, FlatList, ActivityIndicator, Linking, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { subscribeToUsers, deleteUser, getCurrentUser, updateUserProfile, createUser, loadStoreIds, addStoreId, deleteStoreId } from '../../../../api/authApi';
import theme from '../../../helpers/theme';
import CView from '../../../components/common/CView';
import { styles } from '../styles/UserManagement.styles';

const UserManagement = ({ navigation }) => {

  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleUsers, setVisibleUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'admin', 'subadmin', 'user'
  const [isMounted, setIsMounted] = useState(true);
  const [addUserModalVisible, setAddUserModalVisible] = useState(false);
  const [storeManagementModalVisible, setStoreManagementModalVisible] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    phone: '',
    role: 'user',
    storeId: '',
    userId: ''
  });
  const [storeIds, setStoreIds] = useState({});
  const [newStoreId, setNewStoreId] = useState({
    name: ''
  });

  useEffect(() => {
    let unsubscribe = () => { };
    const checkAndSubscribe = async () => {
      try {
        const { user, isAdmin } = await getCurrentUser();
        if (!user || !isAdmin) {
          Alert.alert('Access Denied', 'Admin access required');
          navigation.goBack();
          return;
        }

        // Load store IDs
        const loadedStoreIds = await loadStoreIds();
        console.log('Loaded store IDs:', loadedStoreIds);
        setStoreIds(loadedStoreIds);

        unsubscribe = subscribeToUsers(
          (userList) => {
            if (!isMounted) return;
            const formattedUsers = userList.map(data => ({
              id: data.id,
              name: data.name || 'User',
              userId: data.userId || 'NO_ID',
              phone: data.phoneNumber || data.phone || '',
              joined: data.joined,
              role: data.role || 'user',
              storeId: data.storeId || '',
            }));
            setUsers(formattedUsers);
            setVisibleUsers(formattedUsers);
            setIsLoading(false);
            setRefreshing(false);
            setError(null);
          },
          (error) => {
            if (!isMounted) return;
            console.error('Error fetching users:', error);
            const errorMessage = error.message === 'Admin access required'
              ? 'You must be an admin to view users'
              : 'Failed to load users. Please try again.';
            setError(errorMessage);
            setIsLoading(false);
            setRefreshing(false);
            if (error.message === 'Admin access required') {
              navigation.goBack();
            }
          }
        );
      } catch (error) {
        if (!isMounted) return;
        Alert.alert('Error', 'Failed to verify admin access');
        navigation.goBack();
      }
    };

    setIsMounted(true);
    checkAndSubscribe();

    return () => {
      setIsMounted(false);
      unsubscribe();
    };
  }, [navigation]);

  const handleSearch = (text) => {
    setSearchQuery(text);
  };

  const getFilteredUsers = () => {
    let filtered = users;

    // First apply search filter
    if (searchQuery) {
      const searchText = searchQuery.toLowerCase();
      filtered = filtered.filter(u =>
        u.name?.toLowerCase().includes(searchText) ||
        u.phone?.includes(searchText) ||
        (u.userId && (
          u.userId.toLowerCase().includes(searchText) ||
          u.userId.slice(-4).includes(searchText)
        ))
      );
    }

    // Then apply tab filter
    if (activeTab === 'admin') {
      return filtered.filter(u => u.role === 'admin');
    } else if (activeTab === 'subadmin') {
      return filtered.filter(u => u.role === 'subadmin');
    } else if (activeTab === 'user') {
      return filtered.filter(u => u.role === 'user');
    }

    return filtered;
  };

  const openModal = (user) => {
    setSelectedUser(user);
    setModalVisible(true);
  };

  const updateUserRoleHandler = async () => {
    if (!selectedUser) return;

    // Admin and subadmin users must have a store ID assigned
    if ((selectedUser.role === 'admin' || selectedUser.role === 'subadmin') && !selectedUser.storeId) {
      Alert.alert('Error', 'Admin and Sub Admin users must have a store ID assigned');
      return;
    }

    try {
      await updateUserProfile(selectedUser.id, {
        role: selectedUser.role,
        storeId: selectedUser.storeId
      });
      setModalVisible(false);
      Alert.alert('Success', 'User role updated successfully');
    } catch (err) {
      Alert.alert('Error', 'Failed to update role. Try again.');
    }
  };

  const deleteUserHandler = (id) => {
    Alert.alert("Confirm Delete", "Are you sure you want to delete this user?", [
      { text: "Cancel" },
      {
        text: "Delete",
        onPress: async () => {
          try {
            await deleteUser(id);
            Alert.alert('Success', 'User deleted successfully');
          } catch (error) {
            Alert.alert("Error", "Failed to delete user.");
          }
        },
        style: "destructive"
      }
    ]);
  };

  const handleCall = async (phoneNumber) => {
    try {
      if (!phoneNumber) {
        Alert.alert('Error', 'No phone number available');
        return;
      }
      const formattedNumber = phoneNumber.startsWith('+91') ? phoneNumber : `+91${phoneNumber}`;
      await Linking.openURL(`tel:${formattedNumber}`);
    } catch (error) {
      Alert.alert('Error', 'Could not open phone app');
    }
  };

  const generateUserId = () => {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `MBID${timestamp}${random}`;
  };

  const handleGenerateUserId = () => {
    setNewUser({ ...newUser, userId: generateUserId() });
  };

  const addNewUser = async () => {
    if (!newUser.name || !newUser.phone || !newUser.userId) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    if (newUser.phone.length !== 10) {
      Alert.alert('Error', 'Please enter a valid 10-digit phone number');
      return;
    }

    // Admin and subadmin users must have a store ID assigned
    if ((newUser.role === 'admin' || newUser.role === 'subadmin') && !newUser.storeId) {
      Alert.alert('Error', 'Admin and Sub Admin users must have a store ID assigned');
      return;
    }

    try {
      // Create new user document
      const userData = {
        name: newUser.name,
        phoneNumber: newUser.phone,
        userId: newUser.userId,
        role: newUser.role,
        storeId: newUser.storeId || '',
      };

      await createUser(userData);
      Alert.alert('Success', 'User added successfully');
      setAddUserModalVisible(false);
      setNewUser({
        name: '',
        phone: '',
        role: 'user',
        storeId: '',
        userId: ''
      });
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to add user');
    }
  };

  const addNewStoreId = async () => {
    if (!newStoreId.name) {
      Alert.alert('Error', 'Please enter a store ID');
      return;
    }

    try {
      await addStoreId(newStoreId.name);
      const updatedStoreIds = await loadStoreIds();
      setStoreIds(updatedStoreIds);
      Alert.alert('Success', 'Store ID added successfully');
      setNewStoreId({ name: '' });
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to add store ID');
    }
  };

  const handleDeleteStoreId = (storeId) => {
    console.log('Attempting to delete store ID:', storeId);
    
    Alert.alert("Confirm Delete", `Are you sure you want to delete store ID: ${storeId}?`, [
      { text: "Cancel" },
      {
        text: "Delete",
        onPress: async () => {
          try {
            console.log('Starting delete process for store ID:', storeId);
            await deleteStoreId(storeId);
            console.log('Store ID deleted successfully, reloading store IDs');
            // Add a small delay to ensure Firestore cache is updated
            await new Promise(resolve => setTimeout(resolve, 1000));
            const updatedStoreIds = await loadStoreIds(true); // Force refresh from server
            console.log('Updated store IDs after reload:', updatedStoreIds);
            setStoreIds(updatedStoreIds);
            Alert.alert('Success', 'Store ID deleted successfully');
          } catch (error) {
            console.error('Error deleting store ID:', error);
            Alert.alert('Error', error.message || 'Failed to delete store ID');
          }
        },
        style: "destructive"
      }
    ]);
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin': return 'shield-checkmark';
      case 'subadmin': return 'shield-half';
      default: return 'person-circle';
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return '#FF9500';
      case 'subadmin': return '#007AFF';
      default: return theme.colors.textSecondary;
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin': return '#FFF3E0';
      case 'subadmin': return '#E3F2FD';
      default: return '#F5F5F5';
    }
  };

  const renderUserItem = ({ item }) => (
    <TouchableOpacity
      style={styles.amazonUserCard}
      onPress={() => openModal(item)}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <View style={styles.userAvatarContainer}>
          <View style={[styles.userAvatar, { backgroundColor: getRoleColor(item.role) }]}>
            <Ionicons
              name={getRoleIcon(item.role)}
              size={24}
              color="white"
            />
          </View>
          <View style={[styles.roleBadge, { backgroundColor: getRoleBadgeColor(item.role) }]}>
            <Text style={[styles.roleBadgeText, { color: getRoleColor(item.role) }]}>
              {item.role.toUpperCase()}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.moreButton}
          onPress={() => deleteUserHandler(item.id)}
        >
          <MaterialIcons name="more-vert" size={20} color={theme.colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.userName} numberOfLines={2}>{item.name}</Text>
        <View style={styles.userDetailsRow}>
          <View style={styles.detailItem}>
            <Ionicons name="card-outline" size={14} color={theme.colors.textSecondary} />
            <Text style={styles.detailText} numberOfLines={1}>{item.userId || 'NO_ID'}</Text>
          </View>
          {item.phone && (
            <TouchableOpacity
              style={styles.detailItem}
              onPress={() => handleCall(item.phone)}
            >
              <Ionicons name="call-outline" size={14} color={theme.colors.primary} />
              <Text style={[styles.detailText, { color: theme.colors.primary }]} numberOfLines={1}>
                +91 {item.phone}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {item.storeId && (
          <View style={styles.storeTag}>
            <Ionicons name="storefront-outline" size={12} color={theme.colors.primary} />
            <Text style={styles.storeTagText} numberOfLines={1}>{item.storeId}</Text>
          </View>
        )}

        <Text style={styles.joinedDate} numberOfLines={1}>Joined {item.joined}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderTabs = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.amazonTabContainer}
      contentContainerStyle={styles.amazonTabScrollContent}
    >
      {[
        { key: 'all', label: 'All Users', count: users.length },
        { key: 'admin', label: 'Admins', count: users.filter(u => u.role === 'admin').length },
        { key: 'subadmin', label: 'Sub Admins', count: users.filter(u => u.role === 'subadmin').length },
        { key: 'user', label: 'Users', count: users.filter(u => u.role === 'user').length }
      ].map((tab) => (
        <TouchableOpacity
          key={tab.key}
          style={[
            styles.amazonTab,
            activeTab === tab.key && styles.amazonActiveTab
          ]}
          onPress={() => setActiveTab(tab.key)}
          activeOpacity={0.7}
        >
          <Text style={[
            styles.amazonTabText,
            activeTab === tab.key && styles.amazonActiveTabText
          ]} numberOfLines={1}>
            {tab.label}
          </Text>
          <View style={[
            styles.amazonTabBadge,
            activeTab === tab.key && styles.amazonActiveTabBadge
          ]}>
            <Text style={[
              styles.amazonTabBadgeText,
              activeTab === tab.key && styles.amazonActiveTabBadgeText
            ]}>
              {tab.count}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading users...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Ionicons name="alert-circle-outline" size={64} color={theme.colors.error} />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            setIsLoading(true);
            setError(null);
          }}
        >
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <CView style={styles.container}>
      <StatusBar barStyle='dark-content' backgroundColor='#fff' />

      {/* Amazon-style Header */}
      <View style={styles.amazonHeader}>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.amazonHeaderTitle} numberOfLines={1}>User Management</Text>
          <Text style={styles.amazonHeaderSubtitle} numberOfLines={1}>{users.length} total users</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.amazonSecondaryButton}
            onPress={() => setStoreManagementModalVisible(true)}
          >
            <Ionicons name="business-outline" size={18} color={theme.colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.amazonPrimaryButton}
            onPress={() => setAddUserModalVisible(true)}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.amazonPrimaryButtonText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Amazon-style Search Bar */}
      <View style={styles.amazonSearchContainer}>
        <View style={styles.amazonSearchBar}>
          <Ionicons name="search-outline" size={20} color={theme.colors.textSecondary} />
          <TextInput
            style={styles.amazonSearchInput}
            placeholder="Search users by name, phone, or ID"
            placeholderTextColor={theme.colors.textSecondary}
            value={searchQuery}
            onChangeText={handleSearch}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {renderTabs()}

      <FlatList
        data={getFilteredUsers()}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Ionicons
              name={searchQuery ? "search-outline" : "people-outline"}
              size={64}
              color={theme.colors.textSecondary}
            />
            <Text style={styles.emptyStateTitle}>
              {searchQuery ? 'No matching users found' : 'No users available'}
            </Text>
            <Text style={styles.emptyStateSubtitle}>
              {searchQuery
                ? 'Try adjusting your search terms'
                : 'Add your first user to get started'
              }
            </Text>
          </View>
        )}
        renderItem={renderUserItem}
      />

      {/* User Details Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.amazonModal}>
            {selectedUser && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.amazonModalTitle} numberOfLines={1}>User Details</Text>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
                  </TouchableOpacity>
                </View>

                <ScrollView
                  style={styles.modalScrollView}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  <View style={styles.modalUserInfo}>
                    <View style={[styles.modalUserAvatar, { backgroundColor: getRoleColor(selectedUser.role) }]}>
                      <Ionicons name={getRoleIcon(selectedUser.role)} size={32} color="white" />
                    </View>
                    <Text style={styles.modalUserName} numberOfLines={2}>{selectedUser.name}</Text>
                    <Text style={styles.modalUserId} numberOfLines={1}>{selectedUser.userId}</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.modalPhoneButton}
                    onPress={() => handleCall(selectedUser.phone)}
                  >
                    <Ionicons name="call-outline" size={20} color={theme.colors.primary} />
                    <Text style={styles.modalPhoneText} numberOfLines={1}>
                      {selectedUser.phone ? `+91 ${selectedUser.phone}` : 'No phone number'}
                    </Text>
                  </TouchableOpacity>

                  <Text style={styles.modalJoinedText} numberOfLines={1}>Joined {selectedUser.joined}</Text>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Role</Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.amazonRoleOptions}
                    >
                      {['user', 'subadmin', 'admin'].map((role) => (
                        <TouchableOpacity
                          key={role}
                          onPress={() => setSelectedUser({ ...selectedUser, role })}
                          style={[
                            styles.amazonRoleButton,
                            selectedUser.role === role && styles.amazonSelectedRole
                          ]}
                        >
                          <Ionicons
                            name={getRoleIcon(role)}
                            size={16}
                            color={selectedUser.role === role ? '#fff' : getRoleColor(role)}
                          />
                          <Text style={[
                            styles.amazonRoleText,
                            selectedUser.role === role && styles.amazonSelectedRoleText
                          ]} numberOfLines={1}>
                            {role.charAt(0).toUpperCase() + role.slice(1)}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>
                      Store Assignment {selectedUser.role === 'admin' || selectedUser.role === 'subadmin' ? '*' : ''}
                    </Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.amazonStoreOptions}
                    >
                      {(selectedUser.role !== 'admin' && selectedUser.role !== 'subadmin') && (
                        <TouchableOpacity
                          onPress={() => setSelectedUser({ ...selectedUser, storeId: '' })}
                          style={[
                            styles.amazonStoreButton,
                            !selectedUser.storeId && styles.amazonSelectedStore
                          ]}
                        >
                          <Text style={[
                            styles.amazonStoreText,
                            !selectedUser.storeId && styles.amazonSelectedStoreText
                          ]}>
                            None
                          </Text>
                        </TouchableOpacity>
                      )}
                      {Object.entries(storeIds).map(([key, value]) => (
                        <TouchableOpacity
                          key={key}
                          onPress={() => setSelectedUser({ ...selectedUser, storeId: value })}
                          style={[
                            styles.amazonStoreButton,
                            selectedUser.storeId === value && styles.amazonSelectedStore
                          ]}
                        >
                          <Text style={[
                            styles.amazonStoreText,
                            selectedUser.storeId === value && styles.amazonSelectedStoreText
                          ]} numberOfLines={1}>
                            {value}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                </ScrollView>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.amazonModalSecondaryButton}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={styles.amazonModalSecondaryButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.amazonModalPrimaryButton}
                    onPress={updateUserRoleHandler}
                  >
                    <Text style={styles.amazonModalPrimaryButtonText}>Update User</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Add User Modal */}
      <Modal visible={addUserModalVisible} animationType="slide" transparent={true}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.amazonModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.amazonModalTitle} numberOfLines={1}>Add New User</Text>
              <TouchableOpacity onPress={() => setAddUserModalVisible(false)}>
                <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalScrollView}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.amazonFormGroup}>
                <Text style={styles.amazonFormLabel}>Full Name *</Text>
                <TextInput
                  style={styles.amazonFormInput}
                  placeholder="Enter full name"
                  value={newUser.name}
                  onChangeText={(text) => setNewUser({ ...newUser, name: text })}
                />
              </View>

              <View style={styles.amazonFormGroup}>
                <Text style={styles.amazonFormLabel}>Phone Number *</Text>
                <TextInput
                  style={styles.amazonFormInput}
                  placeholder="10-digit phone number"
                  value={newUser.phone}
                  onChangeText={(text) => setNewUser({ ...newUser, phone: text.replace(/[^0-9]/g, '') })}
                  keyboardType="phone-pad"
                  maxLength={10}
                />
              </View>

              <View style={styles.amazonFormGroup}>
                <Text style={styles.amazonFormLabel}>User ID *</Text>
                <View style={styles.userIdContainer}>
                  <TextInput
                    style={[styles.amazonFormInput, styles.userIdInput]}
                    placeholder="User ID"
                    value={newUser.userId}
                    onChangeText={(text) => setNewUser({ ...newUser, userId: text })}
                  />
                  <TouchableOpacity
                    style={styles.generateButton}
                    onPress={handleGenerateUserId}
                  >
                    <Text style={styles.generateButtonText}>Generate</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.amazonFormGroup}>
                <Text style={styles.amazonFormLabel}>Role</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.amazonRoleOptions}
                >
                  {['user', 'subadmin', 'admin'].map((role) => (
                    <TouchableOpacity
                      key={role}
                      onPress={() => setNewUser({ ...newUser, role })}
                      style={[
                        styles.amazonRoleButton,
                        newUser.role === role && styles.amazonSelectedRole
                      ]}
                    >
                      <Ionicons
                        name={getRoleIcon(role)}
                        size={16}
                        color={newUser.role === role ? '#fff' : getRoleColor(role)}
                      />
                      <Text style={[
                        styles.amazonRoleText,
                        newUser.role === role && styles.amazonSelectedRoleText
                      ]} numberOfLines={1}>
                        {role.charAt(0).toUpperCase() + role.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.amazonFormGroup}>
                <Text style={styles.amazonFormLabel}>
                  Store Assignment {newUser.role === 'admin' || newUser.role === 'subadmin' ? '*' : ''}
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.amazonStoreOptions}
                >
                  {(newUser.role !== 'admin' && newUser.role !== 'subadmin') && (
                    <TouchableOpacity
                      onPress={() => setNewUser({ ...newUser, storeId: '' })}
                      style={[
                        styles.amazonStoreButton,
                        !newUser.storeId && styles.amazonSelectedStore
                      ]}
                    >
                      <Text style={[
                        styles.amazonStoreText,
                        !newUser.storeId && styles.amazonSelectedStoreText
                      ]}>
                        None
                      </Text>
                    </TouchableOpacity>
                  )}
                  {Object.entries(storeIds).map(([key, value]) => (
                    <TouchableOpacity
                      key={key}
                      onPress={() => setNewUser({ ...newUser, storeId: value })}
                      style={[
                        styles.amazonStoreButton,
                        newUser.storeId === value && styles.amazonSelectedStore
                      ]}
                    >
                      <Text style={[
                        styles.amazonStoreText,
                        newUser.storeId === value && styles.amazonSelectedStoreText
                      ]} numberOfLines={1}>
                        {value}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.amazonModalSecondaryButton}
                onPress={() => setAddUserModalVisible(false)}
              >
                <Text style={styles.amazonModalSecondaryButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.amazonModalPrimaryButton}
                onPress={addNewUser}
              >
                <Text style={styles.amazonModalPrimaryButtonText}>Add User</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Store Management Modal */}
      <Modal visible={storeManagementModalVisible} animationType="slide" transparent={true}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.amazonModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.amazonModalTitle} numberOfLines={1}>Store Management</Text>
              <TouchableOpacity onPress={() => setStoreManagementModalVisible(false)}>
                <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalContent}>
              <View style={styles.amazonFormGroup}>
                <Text style={styles.amazonFormLabel}>Add New Store ID</Text>
                <TextInput
                  style={styles.amazonFormInput}
                  placeholder="NEWSTORE001"
                  value={newStoreId.name}
                  onChangeText={(text) => setNewStoreId({ ...newStoreId, name: text.toUpperCase() })}
                />
                <TouchableOpacity style={styles.amazonAddStoreButton} onPress={addNewStoreId}>
                  <Ionicons name="add" size={16} color="#fff" />
                  <Text style={styles.amazonAddStoreButtonText}>Add Store</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.amazonFormGroup}>
                <Text style={styles.amazonFormLabel}>Current Stores</Text>
                <ScrollView style={styles.storeList} showsVerticalScrollIndicator={false}>
                  {Object.entries(storeIds).map(([key, value]) => (
                    <View key={key} style={styles.storeListItem}>
                      <View style={styles.storeItemInfo}>
                        <Ionicons name="storefront-outline" size={16} color={theme.colors.primary} />
                        <Text style={styles.storeItemText} numberOfLines={1}>{value}</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.storeDeleteButton}
                        onPress={() => {
                          console.log('Delete button pressed for store ID:', value);
                          handleDeleteStoreId(value);
                        }}
                        activeOpacity={0.6}
                      >
                        <MaterialIcons name="delete-outline" size={18} color={theme.colors.error} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.amazonModalSecondaryButton}
                onPress={() => setStoreManagementModalVisible(false)}
              >
                <Text style={styles.amazonModalSecondaryButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </CView>
  );
};

export default UserManagement;