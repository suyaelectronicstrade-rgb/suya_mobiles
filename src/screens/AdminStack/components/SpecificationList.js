import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Modal, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { styles } from '../styles/AddProductScreen.styles';
import theme from '../../../helpers/theme';
import { responsivePadding, responsiveWidth } from '../../../helpers/responsiveStyles';
import CView from '../../../components/common/CView';

const SpecificationList = ({ title, data, onAdd, onDelete, onEdit }) => {

  const [newValue, setNewValue] = useState('');
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editValue, setEditValue] = useState('');
  const [loadingAction, setLoadingAction] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const scrollViewRef = useRef(null);
  const [editOriginal, setEditOriginal] = useState(null);

  const displayData = showAll ? data : data.slice(0, 30);

  useEffect(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ x: 0, y: 0, animated: true });
    }
  }, [showAll]);

  const handleEditPress = (item) => {
    setEditOriginal(item);
    setEditValue(item);
    setEditModalVisible(true);
  };

  const handleUpdate = async () => {
    setLoadingAction(true);
    try {
      await onEdit(editOriginal, editValue);
      setEditModalVisible(false);
      setEditOriginal(null);
      setEditValue('');
    } catch (e) {
      // error handled in parent
    } finally {
      setLoadingAction(false);
    }
  };

  const renderItem = (item) => (
    <View style={styles.specItem} key={item}>
      <Text style={styles.specText}>{item}</Text>
      <View style={styles.specActions}>
        <TouchableOpacity onPress={() => handleEditPress(item)}>
          <Icon name="pencil" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onDelete(item)}>
            <Icon name="delete" size={24} color={theme.colors.error} style={{ marginLeft: responsiveWidth(8) }} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <CView style={[styles.specSection, { backgroundColor: "#fff" }]}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.specTitle, { color: theme.colors.text }]}>{title} ({data.length})</Text>
        {data.length > 10 && (
          <TouchableOpacity onPress={() => setShowAll(!showAll)}>
            <Text style={styles.viewAllButton}>
              {showAll ? 'Show Less' : `View More`}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.addSection}>
        <TextInput
          style={[styles.addInput, { backgroundColor: theme.colors.background, color: '#000' }]}
          value={newValue}
          onChangeText={setNewValue}
          placeholder={`Add new ${title.toLowerCase()}`}
          placeholderTextColor={theme.colors.placeholder}
        />
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: theme.colors.primary }]}
          onPress={() => {
            if (newValue.trim()) {
              onAdd(newValue.trim());
              setNewValue('');
            }
          }}
        >
          <Text style={[styles.addButtonText, { color: theme.colors.background }]}>Add</Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        ref={scrollViewRef}
        style={[styles.specList, { maxHeight: showAll ? 300 : 200 }]}
        nestedScrollEnabled={true}
      >
        {displayData.map((item) => renderItem(item))}
      </ScrollView>
      <Modal
        visible={editModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => !loadingAction && setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Value</Text>
            <TextInput
              style={[ { color: '#000', marginBottom: 16, backgroundColor: theme.colors.background, borderColor: theme.colors.placeholder, borderWidth: 1, borderRadius: 8, paddingHorizontal: responsivePadding(12), paddingVertical: responsivePadding(8), fontSize: responsiveWidth(16) , width: '100%'} ]}
              value={editValue}
              onChangeText={setEditValue}
              editable={!loadingAction}
              autoFocus
              placeholder="Edit value"
              placeholderTextColor={theme.colors.placeholder}
            />
            {loadingAction ? (
              <View style={styles.modalLoaderBlock}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={{ color: theme.colors.text, marginTop: 12 }}>Updating...</Text>
              </View>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={handleUpdate}
                >
                  <Text style={styles.modalButtonText}>Update</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={() => setEditModalVisible(false)}
                >
                  <Text style={styles.modalButtonText}>Cancel</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </CView>
  );
};

export default React.memo(SpecificationList, (prevProps, nextProps) => {
  return (
    prevProps.title === nextProps.title &&
    prevProps.data.length === nextProps.data.length &&
    prevProps.data.every((item, index) => item === nextProps.data[index])
  );
});
