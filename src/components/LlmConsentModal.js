import React from 'react';
import {
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import theme from '../theme';
import { LLM_PROVIDER_META } from '../storage';
import { PRIVACY_POLICY_URL } from '../utils/appShare';

// Every field listed here must match what step2SendToLlm actually transmits
// (buildContactCards + buildUserProfileBlock). When that changes, update this
// list AND bump LLM_DATA_CONSENT_VERSION in storage.js so users re-consent.
const SENT_ITEMS = [
  'Contact names',
  'Company, job title and department, when saved on a contact',
  'The first 200 characters of a contact’s notes',
  'The city from a contact’s address',
  'Anything you entered under “Tell us about you”',
];

const NOT_SENT_ITEMS = [
  'Phone numbers, emails or photos',
  'Your call history, notes in Connect, or groups',
];

const Bullet = ({ icon, color, text }) => (
  <View style={styles.bulletRow}>
    <Icon name={icon} size={16} color={color} style={styles.bulletIcon} />
    <Text style={styles.bulletText}>{text}</Text>
  </View>
);

/**
 * Just-in-time disclosure + consent shown before contact details are sent to
 * a third-party LLM for the first time (App Store Guideline 5.1.2, Google Play
 * prominent-disclosure policy). Declining keeps everything on the device and
 * falls back to local heuristics — the user is never blocked.
 *
 * Driven entirely by `useRecategorise` (`consentModalProps`), so every screen
 * that can start categorisation gets the same wording and behaviour.
 */
const LlmConsentModal = ({ visible, provider, onAccept, onDecline }) => {
  const providerLabel = LLM_PROVIDER_META[provider]?.label || 'your LLM provider';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDecline}
    >
      <View style={styles.backdrop}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <Icon
              name="cloud-upload-outline"
              size={40}
              color={theme.colors.primary}
              style={styles.headerIcon}
            />
            <Text style={styles.title}>Send contact details to {providerLabel}?</Text>
            <Text style={styles.body}>
              To suggest groups, Connect will upload some of your contact
              details to {providerLabel}’s servers using the API key you
              added. Connect has no server of its own and keeps no copy.
            </Text>

            <Text style={styles.sectionLabel}>What is uploaded</Text>
            {SENT_ITEMS.map((t) => (
              <Bullet
                key={t}
                icon="arrow-up-circle-outline"
                color={theme.colors.primary}
                text={t}
              />
            ))}

            <Text style={styles.sectionLabel}>Never uploaded</Text>
            {NOT_SENT_ITEMS.map((t) => (
              <Bullet
                key={t}
                icon="lock-outline"
                color={theme.colors.textMuted}
                text={t}
              />
            ))}

            <Text style={styles.sectionLabel}>How it is used</Text>
            <Text style={styles.body}>
              Only to sort your contacts into groups like Family, Friends or
              Office. {providerLabel} processes the data under its own privacy
              policy and your API account terms. You can withdraw consent any
              time in Settings → Auto-categorisation.
            </Text>

            <TouchableOpacity onPress={() => Linking.openURL(PRIVACY_POLICY_URL)}>
              <Text style={styles.link}>Read our privacy policy</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btn, styles.btnPrimary]}
              onPress={onAccept}
              accessibilityRole="button"
            >
              <Text style={styles.btnPrimaryText}>Agree and upload</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btn, styles.btnSecondary]}
              onPress={onDecline}
              accessibilityRole="button"
            >
              <Text style={styles.btnSecondaryText}>
                Don’t upload — group on this device
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.xl,
  },
  headerIcon: {
    alignSelf: 'center',
    marginBottom: theme.spacing.sm,
  },
  title: {
    fontSize: theme.font.h2,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.md,
  },
  sectionLabel: {
    fontSize: theme.font.body,
    fontWeight: '700',
    color: theme.colors.text,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  body: {
    fontSize: theme.font.body,
    color: theme.colors.textMuted,
    lineHeight: 21,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.xs,
  },
  bulletIcon: {
    marginTop: 2,
    marginRight: theme.spacing.sm,
  },
  bulletText: {
    flex: 1,
    fontSize: theme.font.body,
    color: theme.colors.textMuted,
    lineHeight: 20,
  },
  link: {
    fontSize: theme.font.body,
    color: theme.colors.primary,
    fontWeight: '600',
    marginTop: theme.spacing.md,
  },
  btn: {
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    marginTop: theme.spacing.md,
  },
  btnPrimary: {
    backgroundColor: theme.colors.primary,
  },
  btnPrimaryText: {
    color: theme.colors.surface,
    fontWeight: '700',
    fontSize: theme.font.body,
  },
  btnSecondary: {
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  btnSecondaryText: {
    color: theme.colors.text,
    fontWeight: '600',
    fontSize: theme.font.body,
  },
});

export default LlmConsentModal;
