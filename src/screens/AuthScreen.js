import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../theme/colors';
import InputField from '../components/InputField';

export default function AuthScreen({ navigation }) {
  const [isLogin, setIsLogin] = useState(true);

  const handleAuth = () => {
    
    navigation.replace('Home'); 
  };

  return (
    <View style={styles.container}>
      <Text style={styles.brand}>Abdullah</Text>
      <Text style={styles.title}>Procurement AI</Text>
      <Text style={styles.subtitle}>
        {isLogin ? 'Sign in to access the chatbot' : 'Create your account'}
      </Text>

      <View style={styles.card}>
        <InputField placeholder="Email Address" />
        <InputField placeholder="Password" secureTextEntry />

        {!isLogin && (
          <InputField placeholder="Confirm Password" secureTextEntry />
        )}

        <TouchableOpacity style={styles.button} onPress={handleAuth}>
          <Text style={styles.buttonText}>
            {isLogin ? 'Sign In' : 'Sign Up'}
          </Text>
        </TouchableOpacity>

        {isLogin && (
          <Text style={styles.demo}>
            Demo Credentials:{'\n'}
            
          </Text>
        )}

        <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
          <Text style={styles.switch}>
            {isLogin
              ? "Don't have an account? Sign Up"
              : 'Already have an account? Sign In'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  brand: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
    letterSpacing: 2,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginTop: 6,
    color: colors.text,
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 20,
    color: colors.muted,
  },
  card: {
    width: '100%',
    backgroundColor: colors.white,
    padding: 20,
    borderRadius: 12,
    elevation: 3,
  },
  button: {
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: 8,
    marginTop: 10,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  demo: {
    marginTop: 14,
    textAlign: 'center',
    color: colors.muted,
    fontSize: 13,
  },
  switch: {
    marginTop: 16,
    textAlign: 'center',
    color: colors.primary,
    fontWeight: '500',
  },
});

