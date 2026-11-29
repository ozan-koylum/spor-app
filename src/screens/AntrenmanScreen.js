import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import AnimatedIconButton from '../components/AnimatedIconButton';
import GenderSelector from '../components/GenderSelector';

export default function AntrenmanScreen() {
  const [searchText, setSearchText] = useState('');
  const [gender, setGender] = useState('male');
  const [bodyView, setBodyView] = useState('front');

  return (
    <View style={styles.screen}>
      <View style={styles.searchBar}>
        <TextInput
          accessibilityLabel="Kas ara"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardAppearance="dark"
          onChangeText={setSearchText}
          placeholder="Kas ara..."
          placeholderTextColor="#999999"
          returnKeyType="search"
          style={styles.searchInput}
          value={searchText}
        />
        <View pointerEvents="none" style={styles.searchIcon}>
          <Ionicons name="search" size={20} color="#999999" />
        </View>
      </View>
      <View style={styles.genderRow}>
        <GenderSelector value={gender} onChange={setGender} />
        <AnimatedIconButton
          accessibilityLabel={bodyView === 'front' ? 'Ön görünüm seçili' : 'Arka görünüm seçili'}
          accessibilityHint={bodyView === 'front' ? 'Arka görünümü seçer' : 'Ön görünümü seçer'}
          onPress={() => setBodyView((current) => (current === 'front' ? 'back' : 'front'))}
        >
          <Ionicons name="swap-horizontal" size={26} color="#FFFFFF" />
        </AnimatedIconButton>
      </View>
      <Text style={styles.title}>Antrenman</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  searchBar: {
    marginTop: 12,
    marginHorizontal: 16,
    justifyContent: 'center',
  },
  searchInput: {
    minHeight: 48,
    backgroundColor: '#222222',
    borderRadius: 12,
    color: '#FFFFFF',
    fontSize: 16,
    paddingLeft: 44,
    paddingRight: 16,
    paddingVertical: 12,
  },
  searchIcon: {
    position: 'absolute',
    left: 14,
  },
  genderRow: {
    gap: 8,
    alignItems: 'flex-end',
    marginTop: 8,
    marginHorizontal: 16,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '600',
    margin: 24,
  },
});
