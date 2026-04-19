import React, { useEffect, useState, useContext } from 'react';
import {
  View, Text, StyleSheet, FlatList, Image, TouchableOpacity,
  ActivityIndicator, RefreshControl, Dimensions, Modal, ScrollView,
  TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import HapticButton from '../components/HapticButton';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LanguageContext } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { SavedPlant } from '../types';
import {
  subscribeToAllPlants,
  addComment,
  subscribeToComments,
  PlantComment,
} from '../services/firestoreService';

const { width } = Dimensions.get('window');

const LABELS: Record<string, Record<string, string>> = {
  tr: { title: 'Topluluk Akışı', noPlants: 'Henüz paylaşılan bitki yok.', comment: 'Yorum yaz...', send: 'Gönder', comments: 'Yorumlar', close: 'Kapat' },
  en: { title: 'Community Feed', noPlants: 'No plants shared yet.', comment: 'Write a comment...', send: 'Send', comments: 'Comments', close: 'Close' },
  fr: { title: 'Fil communautaire', noPlants: 'Aucune plante partagée.', comment: 'Écrire un commentaire...', send: 'Envoyer', comments: 'Commentaires', close: 'Fermer' },
  es: { title: 'Feed Comunidad', noPlants: 'No hay plantas compartidas.', comment: 'Escribe un comentario...', send: 'Enviar', comments: 'Comentarios', close: 'Cerrar' },
  de: { title: 'Community-Feed', noPlants: 'Keine Pflanzen geteilt.', comment: 'Kommentar schreiben...', send: 'Senden', comments: 'Kommentare', close: 'Schließen' },
  ru: { title: 'Лента сообщества', noPlants: 'Нет поделившихся растений.', comment: 'Написать комментарий...', send: 'Отправить', comments: 'Комментарии', close: 'Закрыть' },
  ar: { title: 'تغذية المجتمع', noPlants: 'لا توجد نباتات مشتركة.', comment: 'اكتب تعليقاً...', send: 'إرسال', comments: 'التعليقات', close: 'إغلاق' },
};

function timeAgo(dateStr: string, lang: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  if (lang === 'tr') {
    if (mins < 1) return 'Az önce';
    if (mins < 60) return `${mins} dk önce`;
    if (hours < 24) return `${hours} sa önce`;
    return `${days} gün önce`;
  }
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

function CommentModal({
  plant, visible, onClose, lang,
}: { plant: SavedPlant | null; visible: boolean; onClose: () => void; lang: string }) {
  const { user } = useAuth();
  const [comments, setComments] = useState<PlantComment[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const lb = LABELS[lang] || LABELS.en;

  useEffect(() => {
    if (!plant) return;
    const unsub = subscribeToComments(plant.id, setComments);
    return unsub;
  }, [plant?.id]);

  const handleSend = async () => {
    if (!text.trim() || !user || !plant) return;
    setSending(true);
    try {
      await addComment(plant.id, user, text.trim());
      setText('');
    } finally {
      setSending(false);
    }
  };

  if (!plant) return null;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={cm.container}>
        <View style={cm.header}>
          <Text style={cm.title}>{lb.comments}</Text>
          <HapticButton onPress={onClose}>
            <Ionicons name="close" size={24} color="#333" />
          </HapticButton>
        </View>
        <ScrollView style={cm.list} contentContainerStyle={{ padding: 16, gap: 12 }}>
          {comments.length === 0 && (
            <Text style={cm.empty}>{lang === 'tr' ? 'İlk yorumu sen yap!' : 'Be the first to comment!'}</Text>
          )}
          {comments.map((c) => (
            <View key={c.id} style={cm.commentRow}>
              <View style={cm.avatar}>
                {c.userPhotoURL ? (
                  <Image source={{ uri: c.userPhotoURL }} style={cm.avatarImg} />
                ) : (
                  <Ionicons name="person-circle" size={32} color="#ccc" />
                )}
              </View>
              <View style={cm.bubble}>
                <Text style={cm.commentUser}>{c.userName}</Text>
                <Text style={cm.commentText}>{c.text}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={cm.inputRow}>
            <TextInput
              style={cm.input}
              value={text}
              onChangeText={setText}
              placeholder={lb.comment}
              placeholderTextColor="#aaa"
              multiline
            />
            <HapticButton
              style={[cm.sendBtn, (!text.trim() || sending) && { opacity: 0.4 }]}
              onPress={handleSend}
              disabled={!text.trim() || sending}
            >
              {sending ? <ActivityIndicator size="small" color="#fff" /> : <Ionicons name="send" size={18} color="#fff" />}
            </HapticButton>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

function PlantCard({ plant, lang, onCommentPress }: { plant: SavedPlant; lang: string; onCommentPress: () => void }) {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(Math.floor(Math.random() * 12));

  return (
    <View style={s.card}>
      {/* User row */}
      <View style={s.userRow}>
        <View style={s.userAvatar}>
          {plant.userPhotoURL ? (
            <Image source={{ uri: plant.userPhotoURL }} style={s.avatarImg} />
          ) : (
            <Ionicons name="person-circle" size={36} color="#ccc" />
          )}
        </View>
        <View style={s.userInfo}>
          <Text style={s.userName}>{plant.userName}</Text>
          <Text style={s.userDate}>{timeAgo(plant.savedAt, lang)}</Text>
        </View>
        <Ionicons name="leaf" size={18} color="#1D9E75" />
      </View>

      {/* Plant photo */}
      {plant.imageUri ? (
        <Image
          source={{ uri: plant.imageUri }}
          style={s.plantImage}
          resizeMode="cover"
        />
      ) : (
        <View style={[s.plantImage, s.plantImagePlaceholder]}>
          <Ionicons name="flower-outline" size={48} color="#ccc" />
        </View>
      )}

      {/* Plant info */}
      <View style={s.infoArea}>
        <View style={s.nameRow}>
          <View style={{ flex: 1 }}>
            <Text style={s.commonName}>{plant.name}</Text>
            <Text style={s.scientificName}>{plant.scientificName}</Text>
          </View>
          {plant.wfo?.family ? <Text style={s.family}>{plant.wfo.family}</Text> : null}
        </View>

        {plant.confidence !== undefined && (
          <View style={s.confidenceRow}>
            <View style={s.confidenceBar}>
              <View style={[s.confidenceFill, { width: `${Math.round(plant.confidence * 100)}%` }]} />
            </View>
            <Text style={s.confidenceText}>{Math.round(plant.confidence * 100)}%</Text>
          </View>
        )}

        {/* Action row */}
        <View style={s.actionRow}>
          <HapticButton
            style={s.actionBtn}
            onPress={() => { setLiked((v) => !v); setLikeCount((c) => c + (liked ? -1 : 1)); }}
            activeOpacity={0.7}
          >
            <Ionicons name={liked ? 'heart' : 'heart-outline'} size={22} color={liked ? '#E74C3C' : '#666'} />
            <Text style={[s.actionText, liked && { color: '#E74C3C' }]}>{likeCount}</Text>
          </HapticButton>

          <HapticButton style={s.actionBtn} onPress={onCommentPress} activeOpacity={0.7}>
            <Ionicons name="chatbubble-outline" size={21} color="#666" />
            <Text style={s.actionText}>{lang === 'tr' ? 'Yorum' : 'Comment'}</Text>
          </HapticButton>

          <HapticButton style={s.actionBtn} activeOpacity={0.7}>
            <Ionicons name="share-social-outline" size={22} color="#666" />
            <Text style={s.actionText}>{lang === 'tr' ? 'Paylaş' : 'Share'}</Text>
          </HapticButton>
        </View>
      </View>
    </View>
  );
}

export default function FeedScreen() {
  const { language } = useContext(LanguageContext);
  const [plants, setPlants] = useState<SavedPlant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPlant, setSelectedPlant] = useState<SavedPlant | null>(null);
  const lb = LABELS[language] || LABELS.en;

  useEffect(() => {
    const unsub = subscribeToAllPlants((data) => {
      setPlants(data);
      setLoading(false);
      setRefreshing(false);
    });
    return unsub;
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.container}>
        <View style={s.headerBar}>
          <Text style={s.headerTitle}>{lb.title}</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#1D9E75" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.container}>
      <View style={s.headerBar}>
        <Ionicons name="flower" size={22} color="#1D9E75" />
        <Text style={s.headerTitle}>{lb.title}</Text>
      </View>

      <FlatList
        data={plants}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PlantCard
            plant={item}
            lang={language}
            onCommentPress={() => setSelectedPlant(item)}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        contentContainerStyle={{ paddingVertical: 8 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => setRefreshing(true)}
            tintColor="#1D9E75"
          />
        }
        ListEmptyComponent={
          <View style={s.emptyBox}>
            <Ionicons name="leaf-outline" size={56} color="#ccc" />
            <Text style={s.emptyText}>{lb.noPlants}</Text>
          </View>
        }
      />

      <CommentModal
        plant={selectedPlant}
        visible={!!selectedPlant}
        onClose={() => setSelectedPlant(null)}
        lang={language}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  headerBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 16, paddingVertical: 14,
    backgroundColor: '#fff', borderBottomWidth: 0.5, borderBottomColor: '#E5E5E5',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#111' },

  card: {
    backgroundColor: '#fff',
    marginHorizontal: 0,
    overflow: 'hidden',
  },
  userRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, paddingVertical: 12,
  },
  userAvatar: { width: 38, height: 38, borderRadius: 19, overflow: 'hidden', backgroundColor: '#F0F0F0', alignItems: 'center', justifyContent: 'center' },
  avatarImg: { width: 38, height: 38, borderRadius: 19 },
  userInfo: { flex: 1 },
  userName: { fontSize: 14, fontWeight: '700', color: '#111' },
  userDate: { fontSize: 12, color: '#999', marginTop: 1 },

  plantImage: { width, height: width * 0.72 },
  plantImagePlaceholder: { backgroundColor: '#F0F0F0', alignItems: 'center', justifyContent: 'center' },

  infoArea: { paddingHorizontal: 14, paddingBottom: 4 },
  nameRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 10, gap: 8 },
  commonName: { fontSize: 15, fontWeight: '700', color: '#111' },
  scientificName: { fontSize: 12, color: '#888', fontStyle: 'italic', marginTop: 2 },
  family: { fontSize: 12, color: '#1D9E75', fontWeight: '500', paddingTop: 2 },

  confidenceRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  confidenceBar: { flex: 1, height: 4, backgroundColor: '#F0F0F0', borderRadius: 2, overflow: 'hidden' },
  confidenceFill: { height: 4, backgroundColor: '#1D9E75', borderRadius: 2 },
  confidenceText: { fontSize: 12, color: '#888', fontWeight: '600', width: 36 },

  actionRow: {
    flexDirection: 'row', gap: 4, paddingVertical: 8,
    borderTopWidth: 0.5, borderTopColor: '#F0F0F0',
  },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 6 },
  actionText: { fontSize: 13, color: '#666', fontWeight: '500' },

  emptyBox: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 15, color: '#aaa' },
});

const cm = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 0.5, borderBottomColor: '#eee' },
  title: { fontSize: 17, fontWeight: '700', color: '#111' },
  list: { flex: 1 },
  empty: { textAlign: 'center', color: '#aaa', marginTop: 32 },
  commentRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  avatar: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  avatarImg: { width: 32, height: 32, borderRadius: 16 },
  bubble: { flex: 1, backgroundColor: '#F5F5F5', borderRadius: 12, padding: 10 },
  commentUser: { fontSize: 12, fontWeight: '700', color: '#333', marginBottom: 3 },
  commentText: { fontSize: 14, color: '#444', lineHeight: 20 },
  inputRow: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 10,
    padding: 12, borderTopWidth: 0.5, borderTopColor: '#eee',
  },
  input: {
    flex: 1, backgroundColor: '#F5F5F5', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 10, fontSize: 14,
    color: '#333', maxHeight: 100,
  },
  sendBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#1D9E75', alignItems: 'center', justifyContent: 'center',
  },
});
