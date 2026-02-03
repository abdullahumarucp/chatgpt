import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Animated,
  StatusBar,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import axios from 'axios';

const colors = {
  primary: '#4a90e2',
  muted: '#999999',
  text: '#222222',
  background: '#f5f7fa',
  white: '#ffffff',
  accent: '#f0f4ff',
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets(); 

  const [chats, setChats] = useState([
    { id: '1', title: 'New Chat', messages: [], date: new Date().toLocaleDateString() },
  ]);
  const [selectedChatId, setSelectedChatId] = useState('1');
  const [input, setInput] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const drawerAnim = useRef(new Animated.Value(-260)).current;
  const listRef = useRef(null);

  const toggleDrawer = () => {
    Animated.timing(drawerAnim, {
      toValue: drawerOpen ? -260 : 0,
      duration: 250,
      useNativeDriver: false,
    }).start(() => setDrawerOpen(!drawerOpen));
  };

  const selectedChat =
    chats.find(c => c.id === selectedChatId) || { messages: [] };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
    };

    setChats(prev =>
      prev.map(chat =>
        chat.id === selectedChatId
          ? { ...chat, messages: [...chat.messages, userMessage] }
          : chat
      )
    );

    setInput('');

    try {
      const response = await axios.post(
        'http://192.168.251.105:3000/chat',
        { message: userMessage.text }
      );

      const aiMessage = {
        id: (Date.now() + 1).toString(),
        text: response.data.reply,
        sender: 'ai',
      };

      setChats(prev =>
        prev.map(chat =>
          chat.id === selectedChatId
            ? { ...chat, messages: [...chat.messages, aiMessage] }
            : chat
        )
      );
    } catch {
      const errMsg = {
        id: (Date.now() + 2).toString(),
        text: 'AI connection failed',
        sender: 'ai',
      };

      setChats(prev =>
        prev.map(chat =>
          chat.id === selectedChatId
            ? { ...chat, messages: [...chat.messages, errMsg] }
            : chat
        )
      );
    }

    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const createNewChat = () => {
    const newId = Date.now().toString();
    setChats([
      { id: newId, title: 'New Chat', messages: [], date: new Date().toLocaleDateString() },
      ...chats,
    ]);
    setSelectedChatId(newId);
  };

  const deleteChat = id => {
    setChats(prev => prev.filter(chat => chat.id !== id));
    if (id === selectedChatId && chats.length > 1) {
      setSelectedChatId(chats[0].id);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      {/* MENU BUTTON */}
      <TouchableOpacity
        onPress={toggleDrawer}
        style={[styles.menuButton, { top: insets.top + 8 }]} // ✅ SAFE
      >
        <Text style={styles.menuText}>☰</Text>
      </TouchableOpacity>

      {/* OVERLAY */}
      {drawerOpen && (
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={toggleDrawer}
        />
      )}

      {/* DRAWER */}
      <Animated.View
        style={[
          styles.drawer,
          {
            left: drawerAnim,
            paddingTop: insets.top + 10, // ✅ FIXES TOP OVERLAP
          },
        ]}
      >
        <View style={styles.drawerHeader}>
          <Text style={styles.drawerTitle}>Chats</Text>
          <TouchableOpacity onPress={toggleDrawer}>
            <Text style={styles.closeButton}>✖️</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.newChatButton} onPress={createNewChat}>
          <Text style={styles.newChatText}>+ New Chat</Text>
        </TouchableOpacity>

        <FlatList
          data={chats}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.chatHistoryItem,
                item.id === selectedChatId && { backgroundColor: colors.accent },
              ]}
              onPress={() => {
                setSelectedChatId(item.id);
                toggleDrawer();
              }}
            >
              <View style={styles.chatTitleRow}>
                <Text style={styles.chatHistoryTitle}>{item.title}</Text>
                <TouchableOpacity onPress={() => deleteChat(item.id)}>
                  <Text style={styles.deleteIcon}>🗑️</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.chatHistoryDate}>{item.date}</Text>
            </TouchableOpacity>
          )}
        />
      </Animated.View>

      {/* MAIN CONTENT + KEYBOARD FIX */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
      >
        {selectedChat.messages.length === 0 ? (
          <View style={styles.welcomeContainer}>
            <View style={styles.botIcon}>
              <Text style={{ fontSize: 32 }}>🤖</Text>
            </View>
            <Text style={styles.welcomeTitle}>Welcome to Procurement AI</Text>
            <Text style={styles.welcomeSubtitle}>
              Ask anything about your procurement data
            </Text>
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={selectedChat.messages}
            keyExtractor={item => item.id}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 12 }}
            onContentSizeChange={() =>
              listRef.current?.scrollToEnd({ animated: true })
            }
            renderItem={({ item }) => (
              <View
                style={[
                  styles.message,
                  item.sender === 'user' ? styles.user : styles.ai,
                ]}
              >
                <Text
                  style={[
                    styles.messageText,
                    item.sender === 'user' && { color: colors.white },
                  ]}
                >
                  {item.text}
                </Text>
              </View>
            )}
          />
        )}

        {/* INPUT */}
        <View style={styles.inputRow}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Ask about procurement data..."
            placeholderTextColor={colors.muted}
            style={styles.input}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
            <Text style={styles.sendText}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  menuButton: {
    position: 'absolute',
    left: 15,
    zIndex: 400,
    elevation: 40,
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  menuText: { fontSize: 26 },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.25)',
    zIndex: 200,
  },

  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 260,
    backgroundColor: colors.white,
    paddingHorizontal: 15,
    paddingBottom: 15,
    zIndex: 300,
    elevation: 30,
  },

  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  drawerTitle: { fontSize: 20, fontWeight: '700' },
  closeButton: { fontSize: 22 },

  newChatButton: {
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 25,
    alignItems: 'center',
    marginBottom: 12,
  },
  newChatText: { color: colors.white, fontWeight: '700' },

  chatHistoryItem: {
    borderRadius: 12,
    padding: 14,
    marginVertical: 6,
    backgroundColor: colors.accent,
  },
  chatTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  chatHistoryTitle: { fontSize: 16, fontWeight: '600', color: colors.primary },
  chatHistoryDate: { fontSize: 12, color: colors.muted },
  deleteIcon: { fontSize: 16 },

  welcomeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  botIcon: {
    backgroundColor: colors.accent,
    padding: 25,
    borderRadius: 50,
    marginBottom: 15,
  },

  welcomeTitle: { fontSize: 24, fontWeight: '700' },
  welcomeSubtitle: { fontSize: 14, color: colors.muted },

  message: {
    padding: 14,
    borderRadius: 15,
    marginVertical: 6,
    maxWidth: '75%',
  },
  user: { backgroundColor: colors.primary, alignSelf: 'flex-end' },
  ai: { backgroundColor: colors.accent, alignSelf: 'flex-start' },

  messageText: { fontSize: 15 },

  inputRow: {
    flexDirection: 'row',
    padding: 12,
    borderTopWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.background,
  },
  input: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 30,
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontSize: 16,
  },
  sendBtn: {
    backgroundColor: colors.primary,
    borderRadius: 30,
    padding: 14,
    marginLeft: 8,
  },
  sendText: { color: colors.white, fontSize: 18, fontWeight: '700' },
});


