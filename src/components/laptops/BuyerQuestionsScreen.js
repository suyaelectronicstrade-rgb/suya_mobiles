import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Alert } from 'react-native';
import theme from '../../helpers/theme';
import { responsiveWidth, responsivePadding, responsiveRadius, responsiveMargin, responsiveHeight } from '../../helpers/responsiveStyles';
import CView from '../common/CView';

const questionsList = [
  {
    id: 'original_box',
    question: 'Do you have the original box and accessories?',
    type: 'yesno',
    icon: '',
    impact: 'high',
    description: 'Original packaging increases resale value'
  },
  {
    id: 'purchase_invoice',
    question: 'Do you have the purchase invoice/receipt?',
    type: 'yesno',
    icon: '',
    impact: 'medium',
    description: 'Helps verify authenticity and warranty status'
  },
  {
    id: 'warranty_status',
    question: 'Is the laptop still under warranty?',
    type: 'yesno',
    icon: '',
    impact: 'high',
    description: 'Active warranty significantly increases value'
  },
  {
    id: 'usage_frequency',
    question: 'How frequently was the laptop used?',
    type: 'multiple',
    icon: '',
    impact: 'medium',
    options: [
      { value: 'light', label: 'Light usage (1-2 hours daily)', bonus: 15 },
      { value: 'moderate', label: 'Moderate usage (3-5 hours daily)', bonus: 5 },
      { value: 'heavy', label: 'Heavy usage (6+ hours daily)', bonus: -5 },
      { value: 'gaming', label: 'Gaming/Heavy workload', bonus: -10 }
    ]
  },
  {
    id: 'environment',
    question: 'In what environment was it primarily used?',
    type: 'multiple',
    icon: '',
    impact: 'low',
    options: [
      { value: 'home', label: 'Home/Personal use', bonus: 5 },
      { value: 'office', label: 'Office/Professional use', bonus: 10 },
      { value: 'student', label: 'Student/Educational use', bonus: 0 },
      { value: 'outdoor', label: 'Frequent travel/outdoor use', bonus: -5 }
    ]
  },
  {
    id: 'upgrades',
    question: 'Have you made any hardware upgrades?',
    type: 'yesno',
    icon: '',
    impact: 'medium',
    description: 'RAM/SSD upgrades can increase value'
  },
  {
    id: 'accidents',
    question: 'Has the laptop ever been dropped or damaged?',
    type: 'yesno',
    icon: '',
    impact: 'high',
    description: 'Even repaired damage affects resale value'
  },
  {
    id: 'liquid_damage',
    question: 'Has it ever been exposed to liquid/moisture?',
    type: 'yesno',
    icon: '',
    impact: 'high',
    description: 'Liquid exposure can cause long-term issues'
  },
  {
    id: 'repair_history',
    question: 'Has the laptop been repaired before?',
    type: 'yesno',
    icon: '',
    impact: 'medium',
    description: 'Repair history affects buyer confidence'
  },
  {
    id: 'selling_reason',
    question: 'Why are you selling this laptop?',
    type: 'multiple',
    icon: '',
    impact: 'low',
    options: [
      { value: 'upgrade', label: 'Upgrading to newer model', bonus: 5 },
      { value: 'unused', label: 'Not using it anymore', bonus: 0 },
      { value: 'need_money', label: 'Need money urgently', bonus: 0 },
      { value: 'issues', label: 'Having technical issues', bonus: -10 }
    ]
  }
];

export default function BuyerQuestionsScreen({ navigation, route }) {
  const { model, specs, defects, images } = route.params;
  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);

  const handleAnswer = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'high': return theme.colors.error;
      case 'medium': return theme.colors.warning;
      case 'low': return theme.colors.success;
      default: return theme.colors.text.secondary;
    }
  };

  const getCompletionPercentage = () => {
    const answeredQuestions = Object.keys(answers).length;
    return Math.round((answeredQuestions / questionsList.length) * 100);
  };

  const proceedToFinalValue = () => {
    if (Object.keys(answers).length < questionsList.length) {
      Alert.alert(
        'Incomplete Information',
        'Please answer all questions to get the most accurate pricing.',
        [
          { text: 'Continue Anyway', onPress: () => navigateToFinalValue() },
          { text: 'Complete Questions', style: 'cancel' }
        ]
      );
    } else {
      navigateToFinalValue();
    }
  };

  const navigateToFinalValue = () => {
    navigation.navigate('FinalValueScreen', {
      model,
      specs,
      defects,
      answers,
      images
    });
  };

  const renderQuestion = (question) => {
    const isAnswered = answers[question.id] !== undefined;

    return (
      <View key={question.id} style={styles.questionCard}>
        <View style={styles.questionHeader}>
          <View style={styles.questionLeft}>
            <Text style={styles.questionIcon}>{question.icon}</Text>
            <View style={styles.questionInfo}>
              <Text style={styles.questionText}>{question.question}</Text>
              {question.description && (
                <Text style={styles.questionDescription}>
                  {question.description}
                </Text>
              )}
            </View>
          </View>
          <View style={[
            styles.impactBadge,
            { backgroundColor: getImpactColor(question.impact) }
          ]}>
            <Text style={styles.impactText}>
              {question.impact.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.answerSection}>
          {question.type === 'yesno' && (
            <View style={styles.yesNoContainer}>
              <TouchableOpacity
                style={[
                  styles.yesNoButton,
                  answers[question.id] === true && styles.selectedYesButton
                ]}
                onPress={() => handleAnswer(question.id, true)}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.yesNoButtonText,
                  answers[question.id] === true && styles.selectedYesButtonText
                ]}>
                  ✓ Yes
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.yesNoButton,
                  answers[question.id] === false && styles.selectedNoButton
                ]}
                onPress={() => handleAnswer(question.id, false)}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.yesNoButtonText,
                  answers[question.id] === false && styles.selectedNoButtonText
                ]}>
                  ✗ No
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {question.type === 'multiple' && (
            <View style={styles.multipleContainer}>
              {question.options.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.multipleOption,
                    answers[question.id] === option.value && styles.selectedMultipleOption
                  ]}
                  onPress={() => handleAnswer(question.id, option.value)}
                  activeOpacity={0.7}
                >
                  <View style={styles.multipleOptionContent}>
                    <Text style={[
                      styles.multipleOptionText,
                      answers[question.id] === option.value && styles.selectedMultipleOptionText
                    ]}>
                      {option.label}
                    </Text>
                    {option.bonus !== undefined && (
                      <View style={[
                        styles.bonusBadge,
                        { backgroundColor: option.bonus > 0 ? theme.colors.success : option.bonus < 0 ? theme.colors.error : theme.colors.text.secondary }
                      ]}>
                        <Text style={styles.bonusText}>
                          {option.bonus > 0 ? '+' : ''}{option.bonus}%
                        </Text>
                      </View>
                    )}
                  </View>
                  {answers[question.id] === option.value && (
                    <View style={styles.checkmark}>
                      <Text style={styles.checkmarkText}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <CView edges={['bottom', 'top', 'left', 'right']} style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Additional Questions</Text>
        <Text style={styles.subtitle}>
          Help us determine the best price for your {model}
        </Text>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[
              styles.progressFill,
              { width: `${getCompletionPercentage()}%` }
            ]} />
          </View>
          <Text style={styles.progressText}>
            {getCompletionPercentage()}% Complete ({Object.keys(answers).length}/{questionsList.length})
          </Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Why These Questions?</Text>
          <Text style={styles.infoText}>
            These questions help us understand your laptop's history and condition better,
            allowing us to offer you the most accurate and fair price possible.
          </Text>
        </View>

        {/* Market Comparison Info */}
        <View style={styles.marketCard}>
          <Text style={styles.marketTitle}>Market Comparison</Text>
          <Text style={styles.marketText}>
            We compare prices across Amazon, Flipkart, and other platforms to ensure
            you get competitive rates based on current market conditions.
          </Text>
        </View>

        {/* Questions */}
        {questionsList.map(renderQuestion)}

        {/* Completion Incentive */}
        {Object.keys(answers).length < questionsList.length && (
          <View style={styles.incentiveCard}>
            <Text style={styles.incentiveTitle}>
              Complete All Questions for Best Price
            </Text>
            <Text style={styles.incentiveText}>
              Answering all questions can increase your offer by up to 10%!
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Bottom Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[
            styles.nextButton,
            Object.keys(answers).length === 0 && styles.disabledButton
          ]}
          onPress={proceedToFinalValue}
          disabled={Object.keys(answers).length === 0}
          activeOpacity={0.8}
        >
          <Text style={[
            styles.nextButtonText,
            Object.keys(answers).length === 0 && styles.disabledButtonText
          ]}>
            {Object.keys(answers).length === questionsList.length
              ? 'Get Final Quote'
              : `Continue (${Object.keys(answers).length}/${questionsList.length})`}
          </Text>
        </TouchableOpacity>
      </View>
    </CView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.card.background,
    paddingHorizontal: responsivePadding(20),
    paddingBottom: responsivePadding(16),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.card.border,
    elevation: 2,
    shadowColor: theme.card.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    fontSize: responsiveWidth(24),
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: responsiveMargin(4),
  },
  subtitle: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text.secondary,
    fontWeight: '400',
    marginBottom: responsiveMargin(16),
  },
  progressContainer: {
    marginTop: responsiveMargin(8),
  },
  progressBar: {
    height: responsiveHeight(6),
    backgroundColor: theme.colors.card.border,
    borderRadius: responsiveRadius(3),
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: responsiveRadius(3),
  },
  progressText: {
    fontSize: responsiveWidth(12),
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: responsiveMargin(4),
  },
  content: {
    flex: 1,
    paddingHorizontal: responsivePadding(20),
  },
  infoCard: {
    backgroundColor: theme.colors.info.light,
    borderRadius: responsiveRadius(12),
    padding: responsivePadding(16),
    marginTop: responsiveMargin(16),
    marginBottom: responsiveMargin(16),
    borderWidth: 1,
    borderColor: theme.colors.info,
  },
  infoTitle: {
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: responsiveMargin(8),
  },
  infoText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text.secondary,
    lineHeight: responsiveHeight(20),
  },
  marketCard: {
    backgroundColor: theme.colors.warning.light,
    borderRadius: responsiveRadius(12),
    padding: responsivePadding(16),
    marginBottom: responsiveMargin(16),
    borderWidth: 1,
    borderColor: theme.colors.warning,
  },
  marketTitle: {
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: responsiveMargin(8),
  },
  marketText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text.secondary,
    lineHeight: responsiveHeight(20),
  },
  questionCard: {
    backgroundColor: theme.colors.card.background,
    borderRadius: responsiveRadius(12),
    padding: responsivePadding(16),
    marginBottom: responsiveMargin(16),
    borderWidth: 1,
    borderColor: theme.colors.card.border,
    elevation: 2,
    shadowColor: theme.card.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: responsiveMargin(16),
  },
  questionLeft: {
    flexDirection: 'row',
    flex: 1,
  },
  questionIcon: {
    fontSize: responsiveWidth(20),
    marginRight: responsiveMargin(12),
  },
  questionInfo: {
    flex: 1,
  },
  questionText: {
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: responsiveMargin(4),
  },
  questionDescription: {
    fontSize: responsiveWidth(13),
    color: theme.colors.text.secondary,
    lineHeight: responsiveHeight(18),
  },
  impactBadge: {
    paddingHorizontal: responsivePadding(8),
    paddingVertical: responsivePadding(4),
    borderRadius: responsiveRadius(12),
    marginLeft: responsiveMargin(8),
  },
  impactText: {
    fontSize: responsiveWidth(10),
    color: theme.colors.background,
    fontWeight: '600',
  },
  answerSection: {
    marginTop: responsiveMargin(8),
  },
  yesNoContainer: {
    flexDirection: 'row',
    gap: responsiveMargin(12),
  },
  yesNoButton: {
    flex: 1,
    padding: responsivePadding(12),
    borderRadius: responsiveRadius(8),
    borderWidth: 1,
    borderColor: theme.colors.card.border,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
  },
  selectedYesButton: {
    backgroundColor: theme.colors.success.light,
    borderColor: theme.colors.success,
  },
  selectedNoButton: {
    backgroundColor: theme.colors.error.light,
    borderColor: theme.colors.error,
  },
  yesNoButtonText: {
    fontSize: responsiveWidth(14),
    fontWeight: '500',
    color: theme.colors.text.primary,
  },
  selectedYesButtonText: {
    color: theme.colors.success,
  },
  selectedNoButtonText: {
    color: theme.colors.error,
  },
  multipleContainer: {
    gap: responsiveMargin(8),
  },
  multipleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: responsivePadding(12),
    borderRadius: responsiveRadius(8),
    borderWidth: 1,
    borderColor: theme.colors.card.border,
    backgroundColor: theme.colors.background,
  },
  selectedMultipleOption: {
    backgroundColor: theme.colors.badge.background,
    borderColor: theme.colors.primary,
  },
  multipleOptionContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  multipleOptionText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text.primary,
    flex: 1,
  },
  selectedMultipleOptionText: {
    color: theme.colors.primary,
    fontWeight: '500',
  },
  bonusBadge: {
    paddingHorizontal: responsivePadding(6),
    paddingVertical: responsivePadding(2),
    borderRadius: responsiveRadius(8),
    marginLeft: responsiveMargin(8),
  },
  bonusText: {
    fontSize: responsiveWidth(10),
    color: theme.colors.background,
    fontWeight: '600',
  },
  checkmark: {
    width: responsiveWidth(20),
    height: responsiveWidth(20),
    borderRadius: responsiveRadius(10),
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: responsiveMargin(8),
  },
  checkmarkText: {
    color: theme.colors.background,
    fontSize: responsiveWidth(12),
    fontWeight: 'bold',
  },
  incentiveCard: {
    backgroundColor: theme.colors.badge.background,
    borderRadius: responsiveRadius(12),
    padding: responsivePadding(16),
    marginBottom: responsiveMargin(16),
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  incentiveTitle: {
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: responsiveMargin(8),
  },
  incentiveText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text.secondary,
    lineHeight: responsiveHeight(20),
  },
  buttonContainer: {
    paddingHorizontal: responsivePadding(20),
    paddingVertical: responsivePadding(16),
    backgroundColor: theme.colors.card.background,
    borderTopWidth: 1,
    borderTopColor: theme.colors.card.border,
  },
  nextButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: responsivePadding(16),
    borderRadius: responsiveRadius(8),
    alignItems: 'center',
    elevation: 2,
    shadowColor: theme.card.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  disabledButton: {
    backgroundColor: theme.colors.text.secondary,
    opacity: 0.6,
  },
  nextButtonText: {
    color: theme.colors.background,
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  disabledButtonText: {
    color: theme.colors.card.border,
  },
});