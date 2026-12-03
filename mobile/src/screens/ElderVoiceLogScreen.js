import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import SafeIcon from '../components/SafeIcon';
import { elderApi } from '../services/api';

export default function ElderVoiceLogScreen({ user, navigation }) {
  const [spokenText, setSpokenText] = useState('');
  const [extractedFoods, setExtractedFoods] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleAnalyzeMeal = async () => {
    if (!spokenText.trim()) {
      Alert.alert('Meal text required', 'Type or paste a meal description before analyzing.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const { data } = await elderApi.analyzeMealText(spokenText.trim());
      const foods = Array.isArray(data?.foods) ? data.foods : [];
      setExtractedFoods(foods.map((food) => {
        const quantity = Math.max(1, Number(food.quantity) || 1);
        const calories = Number(food.calories) || Number(food.unit_calories || 0) * quantity;
        return {
          ...food,
          quantity,
          unit: food.unit || 'serving',
          unit_calories: Number(food.unit_calories) || calories / quantity,
          calories,
          calcium_mg: Number(food.calcium_mg) || 0,
        };
      }));
      if (foods.length === 0) {
        Alert.alert('No foods found', 'Try adding meal items and quantities, then analyze again.');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.detail || err.message || 'The meal text could not be analyzed.';
      Alert.alert('Analysis Failed', errorMessage);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleQuantityChange = (index, delta) => {
    setExtractedFoods(prev =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const newQty = Math.max(1, Math.min(10, item.quantity + delta));
        return {
          ...item,
          quantity: newQty,
          calories: item.unit_calories * newQty,
          calcium_mg: Math.round((item.calcium_mg / item.quantity) * newQty),
        };
      })
    );
  };

  const totalCalories = extractedFoods.reduce((acc, f) => acc + f.calories, 0);

  const handleSaveMealLog = async () => {
    if (extractedFoods.length === 0) {
      Alert.alert('No meal to save', 'Analyze a meal description before saving it.');
      return;
    }

    setIsSaving(true);
    try {
      await elderApi.logMeal({
        elder_name: user?.name || user?.email || 'Senior',
        meal_name: extractedFoods.map(f => `${f.quantity} ${f.unit} ${f.name}`).join(', '),
        meal_type: extractedFoods[0]?.category || 'Lunch',
        calories: totalCalories,
        logged_via: 'manual',
        logged_at: new Date().toISOString(),
      });
      Alert.alert('✅ Meal Saved', `Your breakfast log (${totalCalories} kcal) has been recorded with quantity breakdown and synced to Caregiver portal.`, [
        { text: 'OK', onPress: () => navigation.navigate('Home') }
      ]);
    } catch (err) {
      const errorMessage = err.response?.data?.detail || err.message || 'The meal could not be saved. Please try again.';
      Alert.alert('Meal Not Saved', errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Title Header */}
        <Text style={styles.pageTitle}>Meal Logger</Text>
        <Text style={styles.pageSubtitle}>Type or paste a meal description. HealthSpan will analyze quantities and nutrients. Speech-to-text is not available in this app yet.</Text>

        {/* Analyze the entered meal text using the backend food analyzer. */}
        <View style={styles.micContainer}>
          <TouchableOpacity
            style={[styles.bigMicButton, isAnalyzing && { opacity: 0.7 }]}
            onPress={handleAnalyzeMeal}
            disabled={isAnalyzing}
          >
            {isAnalyzing
              ? <ActivityIndicator color="#020617" />
              : <SafeIcon name="nutrition" size={32} color="#020617" />}
          </TouchableOpacity>
          <Text style={styles.micStatusText}>
            {isAnalyzing ? 'Analyzing meal...' : 'Tap to Analyze Meal'}
          </Text>
        </View>

        {/* Spoken Transcription Box */}
        <View style={styles.transcriptionCard}>
          <Text style={styles.cardHeader}>Speech Transcription (NLP Input):</Text>
          <TextInput
            style={styles.transcriptionInput}
            value={spokenText}
            onChangeText={setSpokenText}
            placeholder="Example: 3 idlis with 1 cup sambar for breakfast"
            placeholderTextColor="#64748b"
            multiline
          />
        </View>

        {/* Extracted Food Entities with Quantity Steppers */}
        <Text style={styles.sectionHeading}>Extracted Food Items & Quantity Multipliers:</Text>
        <View style={styles.foodList}>
          {extractedFoods.map((f, i) => (
            <View key={i} style={styles.foodItemCard}>
              <View style={styles.foodHeaderRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.foodItemName}>{f.name}</Text>
                  <Text style={styles.foodItemMeta}>{f.category} • {f.unit_calories} kcal per {f.unit}</Text>
                </View>
                <Text style={styles.foodItemCal}>{f.calories} kcal</Text>
              </View>

              {/* Quantity Stepper */}
              <View style={styles.qtyRow}>
                <Text style={styles.qtyLabel}>Quantity ({f.unit}):</Text>
                <View style={styles.stepperWrap}>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() => handleQuantityChange(i, -1)}
                  >
                    <Text style={styles.stepBtnText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.stepValueText}>{f.quantity}</Text>
                  <TouchableOpacity
                    style={styles.stepBtnAdd}
                    onPress={() => handleQuantityChange(i, 1)}
                  >
                    <Text style={styles.stepBtnTextAdd}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Total Summary */}
        <View style={styles.totalBar}>
          <Text style={styles.totalLabel}>Total Calculated Calories:</Text>
          <Text style={styles.totalValue}>{totalCalories} kcal</Text>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, (isSaving || extractedFoods.length === 0) && { opacity: 0.7 }]}
          onPress={handleSaveMealLog}
          disabled={isSaving || extractedFoods.length === 0}
        >
          <SafeIcon name="checkmark-circle" size={18} color="#020617" />
          <Text style={styles.saveButtonText}>{isSaving ? 'Saving Log...' : `Confirm & Save ${totalCalories} kcal Meal`}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  pageTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  pageSubtitle: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 4,
    marginBottom: 20,
  },
  micContainer: {
    alignItems: 'center',
    marginVertical: 14,
  },
  bigMicButton: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: '#10b981',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#10b981',
    shadowOpacity: 0.5,
    shadowRadius: 16,
  },
  bigMicButtonRecording: {
    backgroundColor: '#ef4444',
  },
  micStatusText: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 12,
  },
  transcriptionCard: {
    backgroundColor: '#0f172a',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginVertical: 14,
  },
  cardHeader: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  transcriptionInput: {
    color: '#ffffff',
    fontSize: 14,
    lineHeight: 20,
  },
  sectionHeading: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 10,
  },
  foodList: {
    gap: 10,
    marginBottom: 12,
  },
  foodItemCard: {
    backgroundColor: '#0f172a',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  foodHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  foodItemName: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  foodItemMeta: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 2,
  },
  foodItemCal: {
    color: '#10b981',
    fontSize: 15,
    fontWeight: '900',
  },
  qtyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
  },
  qtyLabel: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
  stepperWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: {
    color: '#cbd5e1',
    fontSize: 16,
    fontWeight: 'bold',
  },
  stepValueText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
    minWidth: 18,
    textAlign: 'center',
  },
  stepBtnAdd: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#10b981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnTextAdd: {
    color: '#020617',
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#10b98115',
    borderColor: '#10b98140',
    borderWidth: 1,
    padding: 14,
    borderRadius: 16,
    marginBottom: 12,
  },
  totalLabel: {
    color: '#10b981',
    fontSize: 13,
    fontWeight: 'bold',
  },
  totalValue: {
    color: '#10b981',
    fontSize: 18,
    fontWeight: '900',
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  symptomTag: {
    backgroundColor: '#f59e0b15',
    borderColor: '#f59e0b40',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  symptomTagText: {
    color: '#f59e0b',
    fontSize: 12,
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#10b981',
    borderRadius: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
  },
  saveButtonText: {
    color: '#020617',
    fontSize: 15,
    fontWeight: '900',
  },
});
