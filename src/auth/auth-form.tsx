import { Link } from "expo-router";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { FamTrackBrand } from "@/components/famtrack-brand";

import { getAuthErrorMessage, useAuth } from "./auth-context";

type AuthFormProps = {
  mode: "login" | "register";
};

export function AuthForm({ mode }: AuthFormProps) {
  const isRegister = mode === "register";
  const { register, signIn } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async () => {
    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (isRegister && trimmedName.length < 2) {
      setError("Enter your name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (isRegister && password.length < 6) {
      setError("Your password must be at least 6 characters.");
      return;
    }
    if (!password) {
      setError("Enter your password.");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      if (isRegister) {
        await register(trimmedName, normalizedEmail, password);
      } else {
        await signIn(normalizedEmail, password);
      }
    } catch (submitError) {
      setError(getAuthErrorMessage(submitError));
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <SafeAreaView style={styles.safeArea}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.content}>
              <FamTrackBrand />

              <View style={styles.intro}>
                <Text style={styles.eyebrow}>FAMILY, CLOSER EVERY DAY</Text>
                <Text style={styles.title}>
                  {isRegister
                    ? "Bring your family together."
                    : "Good to have you back."}
                </Text>
                <Text style={styles.subtitle}>
                  {isRegister
                    ? "Create an account to keep your family connected."
                    : "Sign in to stay in the loop with your loved ones."}
                </Text>
              </View>

              <View style={styles.card}>
                <View style={styles.cardHeading}>
                  <Text style={styles.formTitle}>
                    {isRegister ? "Create your account" : "Welcome back"}
                  </Text>
                  <Text style={styles.formSubtitle}>
                    {isRegister
                      ? "A few details and you’re all set."
                      : "Enter your details to continue."}
                  </Text>
                </View>

                {isRegister && (
                  <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Your name</Text>
                    <TextInput
                      accessibilityLabel="Name"
                      autoComplete="name"
                      autoCapitalize="words"
                      onChangeText={setName}
                      placeholder="e.g. Alex Morgan"
                      placeholderTextColor="#98A49B"
                      returnKeyType="next"
                      style={styles.input}
                      value={name}
                    />
                  </View>
                )}

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Email address</Text>
                  <TextInput
                    accessibilityLabel="Email"
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect={false}
                    keyboardType="email-address"
                    onChangeText={setEmail}
                    placeholder="you@example.com"
                    placeholderTextColor="#98A49B"
                    returnKeyType="next"
                    style={styles.input}
                    textContentType="emailAddress"
                    value={email}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Password</Text>
                  <View style={styles.passwordInputContainer}>
                    <TextInput
                      accessibilityLabel="Password"
                      autoCapitalize="none"
                      autoComplete={
                        isRegister ? "new-password" : "current-password"
                      }
                      onChangeText={setPassword}
                      onSubmitEditing={() => void handleSubmit()}
                      placeholder={
                        isRegister
                          ? "At least 6 characters"
                          : "Enter your password"
                      }
                      placeholderTextColor="#98A49B"
                      returnKeyType="done"
                      secureTextEntry={!passwordVisible}
                      style={styles.passwordInput}
                      textContentType={isRegister ? "newPassword" : "password"}
                      value={password}
                    />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={
                        passwordVisible ? "Hide password" : "Show password"
                      }
                      accessibilityState={{ selected: passwordVisible }}
                      hitSlop={8}
                      onPress={() => setPasswordVisible((visible) => !visible)}
                      style={styles.passwordToggle}
                    >
                      <Ionicons
                        name={passwordVisible ? "eye-off-outline" : "eye-outline"}
                        size={21}
                        color="#64756A"
                      />
                    </Pressable>
                  </View>
                </View>

                {error && (
                  <Text accessibilityLiveRegion="polite" style={styles.error}>
                    {error}
                  </Text>
                )}

                <Pressable
                  accessibilityRole="button"
                  disabled={busy}
                  onPress={() => void handleSubmit()}
                  style={({ pressed }) => [
                    styles.submitButton,
                    pressed && !busy && styles.buttonPressed,
                    busy && styles.buttonDisabled,
                  ]}
                >
                  {busy ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.submitButtonText}>
                      {isRegister ? "Create account" : "Sign in"}
                    </Text>
                  )}
                </Pressable>

                <View style={styles.footer}>
                  <Text style={styles.footerText}>
                    {isRegister
                      ? "Already part of FamTrack? "
                      : "New to FamTrack? "}
                  </Text>
                  <Link
                    accessibilityRole="link"
                    href={isRegister ? "/(auth)/login" : "/(auth)/register"}
                    style={styles.link}
                  >
                    {isRegister ? "Sign in" : "Create an account"}
                  </Link>
                </View>
              </View>

              <Text style={styles.footnote}>
                Your family’s moments and information stay in one place.
              </Text>
            </View>
          </ScrollView>
        </SafeAreaView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#F4F7F0",
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingVertical: 24,
  },
  content: {
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
    gap: 28,
  },
  intro: {
    gap: 9,
    marginTop: 4,
  },
  eyebrow: {
    color: "#397B5E",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  title: {
    color: "#18392B",
    fontSize: 31,
    fontWeight: "800",
    letterSpacing: -0.8,
    lineHeight: 37,
  },
  subtitle: {
    color: "#64756A",
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingVertical: 24,
    gap: 19,
    borderWidth: 1,
    borderColor: "#E8EEE7",
  },
  cardHeading: {
    gap: 5,
    marginBottom: 1,
  },
  formTitle: {
    color: "#1A3024",
    fontSize: 22,
    fontWeight: "800",
  },
  formSubtitle: {
    color: "#718076",
    fontSize: 14,
    lineHeight: 22,
  },
  fieldGroup: {
    gap: 7,
  },
  label: {
    color: "#30463A",
    fontSize: 13,
    fontWeight: "700",
  },
  input: {
    minHeight: 54,
    borderColor: "#E1E9E1",
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    color: "#1A3024",
    fontSize: 15,
    backgroundColor: "#FBFCFA",
  },
  passwordInputContainer: {
    position: "relative",
  },
  passwordInput: {
    minHeight: 54,
    borderColor: "#E1E9E1",
    borderWidth: 1,
    borderRadius: 14,
    paddingLeft: 14,
    paddingRight: 52,
    color: "#1A3024",
    fontSize: 15,
    backgroundColor: "#FBFCFA",
  },
  passwordToggle: {
    position: "absolute",
    right: 10,
    top: 8,
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  error: {
    color: "#B42318",
    fontSize: 13,
    lineHeight: 20,
    marginTop: -7,
  },
  submitButton: {
    minHeight: 56,
    borderRadius: 15,
    backgroundColor: "#1D684D",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    marginTop: 1,
  },
  footerText: {
    color: "#718076",
    fontSize: 13,
  },
  link: {
    color: "#1D684D",
    fontSize: 13,
    fontWeight: "800",
  },
  footnote: {
    color: "#89958C",
    textAlign: "center",
    fontSize: 12,
    lineHeight: 18,
  },
});
