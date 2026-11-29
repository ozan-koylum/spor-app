import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

const sampleProfile = {
  firstName: 'Deniz',
  lastName: 'Yılmaz',
  age: 22,
  height: 175,
  weight: 70,
};

const profileFields = [
  { name: 'firstName', label: 'Ad' },
  { name: 'lastName', label: 'Soyad' },
  { name: 'age', label: 'Yaş', keyboardType: 'number-pad' },
  { name: 'height', label: 'Boy', unit: 'cm', keyboardType: 'decimal-pad' },
  { name: 'weight', label: 'Kilo', unit: 'kg', keyboardType: 'decimal-pad' },
];

function parseMeasurement(input) {
  const value = input.trim();
  return /^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(value)
    ? Number(value.replace(',', '.'))
    : NaN;
}

export default function ProfilScreen() {
  const [profile, setProfile] = useState(sampleProfile);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');

  function openEditor() {
    setError('');
    setDraft(Object.fromEntries(profileFields.map(({ name }) => [name, String(profile[name])])));
  }

  function closeEditor() {
    Keyboard.dismiss();
    setDraft(null);
  }

  function saveProfile() {
    const firstName = draft.firstName.trim();
    const lastName = draft.lastName.trim();
    const age = Number(draft.age.trim());
    const height = parseMeasurement(draft.height);
    const weight = parseMeasurement(draft.weight);

    if (!firstName || !lastName) {
      setError('Ad ve soyad boş bırakılamaz.');
      return;
    }
    if (!/^\d+$/.test(draft.age.trim()) || !Number.isSafeInteger(age) || age <= 0) {
      setError('Yaşı pozitif bir tam sayı olarak gir.');
      return;
    }
    if (!Number.isFinite(height) || height <= 0) {
      setError('Boy için geçerli bir pozitif sayı gir.');
      return;
    }
    if (!Number.isFinite(weight) || weight <= 0) {
      setError('Kilo için geçerli bir pozitif sayı gir.');
      return;
    }

    setProfile({
      firstName,
      lastName,
      age,
      height: draft.height.trim(),
      weight: draft.weight.trim(),
    });
    closeEditor();
  }

  if (draft) {
    return (
      <ScrollView
        key="edit"
        style={styles.screen}
        contentContainerStyle={styles.content}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.editorHeader}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Geri"
            onPress={closeEditor}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </Pressable>
          <Text accessibilityRole="header" style={styles.editorTitle}>Profili Düzenle</Text>
        </View>
        <View style={styles.form}>
          {profileFields.map(({ name, label, unit, keyboardType }) => {
            const fieldLabel = unit ? `${label} (${unit})` : label;
            return (
              <View key={name} style={styles.field}>
                <Text style={styles.label}>{fieldLabel}</Text>
                <TextInput
                  accessibilityLabel={fieldLabel}
                  keyboardAppearance="dark"
                  keyboardType={keyboardType}
                  onChangeText={(value) => {
                    setDraft((current) => ({ ...current, [name]: value }));
                    setError('');
                  }}
                  style={styles.input}
                  value={draft[name]}
                />
              </View>
            );
          })}
        </View>
        <View style={styles.editorActions}>
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          <Pressable accessibilityRole="button" onPress={saveProfile} style={styles.editButton}>
            <Text style={styles.editLabel}>Değişiklikleri Kaydet</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={closeEditor} style={styles.cancelButton}>
            <Text style={styles.value}>İptal</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  const { firstName, lastName, age, height, weight } = profile;
  const details = [
    ['Ad', firstName],
    ['Soyad', lastName],
    ['Yaş', age],
    ['Boy', `${height} cm`],
    ['Kilo', `${weight} kg`],
  ];

  return (
    <ScrollView key="profile" style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="person-outline" size={44} color="#D9D9D9" />
        </View>
        <Text accessibilityRole="header" style={styles.name}>
          {`${firstName} ${lastName}`}
        </Text>
      </View>

      <View style={styles.details}>
        {details.map(([label, value], index) => (
          <View key={label} style={[styles.row, index > 0 && styles.rowDivider]}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
          </View>
        ))}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={openEditor}
        style={styles.editButton}
      >
        <Text style={styles.editLabel}>Profili Düzenle</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 20,
    gap: 24,
  },
  header: {
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#222222',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
  },
  details: {
    backgroundColor: '#191919',
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  row: {
    minHeight: 52,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  rowDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#333333',
  },
  label: {
    color: '#999999',
    fontSize: 16,
    flexShrink: 1,
  },
  value: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'right',
  },
  editorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#222222',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editorTitle: {
    flexShrink: 1,
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
  },
  form: {
    gap: 16,
  },
  field: {
    gap: 8,
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#222222',
    color: '#FFFFFF',
    fontSize: 16,
  },
  editorActions: {
    gap: 12,
    marginTop: 'auto',
  },
  cancelButton: {
    minHeight: 48,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#222222',
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    color: '#FF6666',
    fontSize: 14,
  },
  editButton: {
    marginTop: 'auto',
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF0000',
  },
  editLabel: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
});
