import React, { useState } from 'react';
import { View, ScrollView } from 'react-native';
import { TextInput, Menu, List, Searchbar } from 'react-native-paper';
import { styles } from './styles';
import CView from './common/CView';

const Searchable = ({ label, value, onChangeText, data = [], error }) => {
  const [visible, setVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredData = data.filter(item => 
    (typeof item === 'string' ? item : item?.name || '')
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  const handleSelect = (item) => {
    onChangeText(item);
    setVisible(false);
    setSearchQuery('');
  };

  const displayValue = typeof value === 'string' ? value : value?.name || '';

  return (
    <CView style={styles.searchableContainer}>
      <TextInput
        label={label}
        value={displayValue}
        onFocus={() => setVisible(true)}
        error={error}
        right={<TextInput.Icon icon={visible ? "chevron-up" : "chevron-down"} />}
      />
      
      <Menu
        visible={visible}
        onDismiss={() => setVisible(false)}
        anchor={<View />}
        style={styles.menu}
      >
        <Searchbar
          placeholder={`Search ${label}`}
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />
        <ScrollView style={styles.menuScroll}>
          {filteredData.map((item, index) => (
            <List.Item
              key={index}
              title={typeof item === 'string' ? item : item.name}
              onPress={() => handleSelect(item)}
              style={styles.menuItem}
            />
          ))}
        </ScrollView>
      </Menu>
    </CView>
  );
};

export default Searchable;
