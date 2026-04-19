import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, Image,
  TouchableOpacity, Alert, Modal, ScrollView, Dimensions,
  TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import HapticButton from '../components/HapticButton';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { SavedPlant } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import {
  subscribeToAllPlants,
  subscribeToMyPlants,
  deletePlantFromFirestore,
  addComment,
  subscribeToComments,
  PlantComment,
} from '../services/firestoreService';

const { width } = Dimensions.get('window');

export default function MyPlantsScreen() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const [tab, setTab] = useState<'community' | 'mine'>('community');
  const [allPlants, setAllPlants] = useState<SavedPlant[]>([]);
  const [myPlants, setMyPlants] = useState<SavedPlant[]>([]);
  const [selected, setSelected] = useState<SavedPlant | null>(null);
  const [comments, setComments] = useState<PlantComment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    const unsub = subscribeToAllPlants(setAllPlants);
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeToMyPlants(user.uid, setMyPlants);
    return unsub;
  }, [user]);

  const plants = tab === 'community' ? allPlants : myPlants;

  useEffect(() => {
    if (!selected) { setComments([]); return; }
    const unsub = subscribeToComments(selected.id, setComments);
    return unsub;
  }, [selected]);

  const handleSendComment = async () => {
    if (!commentText.trim() || !user || !selected) return;
    setSending(true);
    try {
      await addComment(selected.id, user, commentText.trim());
      setCommentText('');
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 300);
    } finally {
      setSending(false);
    }
  };

  const handleDelete = (plant: SavedPlant) => {
    Alert.alert(t.myPlants.delete, t.myPlants.deleteConfirm, [
      { text: language === 'tr' ? 'İptal' : 'Cancel', style: 'cancel' },
      {
        text: t.myPlants.delete,
        style: 'destructive',
        onPress: async () => {
          await deletePlantFromFirestore(plant.id);
          setSelected(null);
        },
      },
    ]);
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('tr-TR', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const timeAgo = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'az önce';
    if (mins < 60) return `${mins} dk önce`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} sa önce`;
    return `${Math.floor(hrs / 24)} gün önce`;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t.myPlants.title}</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{plants.length}</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <HapticButton
          style={[styles.tab, tab === 'community' && styles.tabActive]}
          onPress={() => setTab('community')}
        >
          <Ionicons name="earth-outline" size={15} color={tab === 'community' ? '#1D9E75' : '#888'} />
          <Text style={[styles.tabText, tab === 'community' && styles.tabTextActive]}>
            {language === 'tr' ? 'Topluluk' : 'Community'}
          </Text>
        </HapticButton>
        <HapticButton
          style={[styles.tab, tab === 'mine' && styles.tabActive]}
          onPress={() => setTab('mine')}
        >
          <Ionicons name="person-outline" size={15} color={tab === 'mine' ? '#1D9E75' : '#888'} />
          <Text style={[styles.tabText, tab === 'mine' && styles.tabTextActive]}>
            {language === 'tr' ? 'Bitkilerim' : 'My Plants'}
          </Text>
        </HapticButton>
      </View>

      {plants.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="leaf-outline" size={48} color="#C0DD97" />
          <Text style={styles.emptyTitle}>{t.myPlants.empty}</Text>
          <Text style={styles.emptySub}>{t.myPlants.emptyDesc}</Text>
        </View>
      ) : (
        <FlatList
          data={plants}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <HapticButton style={styles.card} onPress={() => setSelected(item)} activeOpacity={0.85}>
              <Image source={{ uri: item.imageUri }} style={styles.cardImage} />
              <View style={styles.cardContent}>
                <View style={styles.cardTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardName}>{item.name}</Text>
                    <Text style={styles.cardScientific}>{item.scientificName}</Text>
                  </View>
                  {tab === 'mine' && (
                    <HapticButton onPress={() => handleDelete(item)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                      <Ionicons name="trash-outline" size={18} color="#E24B4A" />
                    </HapticButton>
                  )}
                </View>

                {tab === 'community' && item.userName && (
                  <View style={styles.userRow}>
                    {item.userPhotoURL ? (
                      <Image source={{ uri: item.userPhotoURL }} style={styles.avatar} />
                    ) : (
                      <View style={styles.avatarFallback}>
                        <Text style={styles.avatarLetter}>{item.userName[0]}</Text>
                      </View>
                    )}
                    <Text style={styles.userName}>{item.userName}</Text>
                    <Text style={styles.timeAgo}>· {timeAgo(item.savedAt)}</Text>
                  </View>
                )}

                <View style={styles.cardMeta}>
                  {item.care?.watering && (
                    <View style={styles.metaItem}>
                      <Ionicons name="water-outline" size={13} color="#1D9E75" />
                      <Text style={styles.metaText}>{item.care.watering}</Text>
                    </View>
                  )}
                  {item.care?.sunlight && (
                    <View style={styles.metaItem}>
                      <Ionicons name="sunny-outline" size={13} color="#BA7517" />
                      <Text style={styles.metaText}>{item.care.sunlight}</Text>
                    </View>
                  )}
                </View>
              </View>
            </HapticButton>
          )}
        />
      )}

      {/* Detail Modal */}
      <Modal visible={!!selected} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setSelected(null)}>
        {selected && (
          <SafeAreaView style={styles.modalContainer}>
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={styles.modalHeader}>
              <HapticButton onPress={() => setSelected(null)} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={22} color="#111" />
              </HapticButton>
              <Text style={styles.modalHeaderTitle}>{selected.name}</Text>
              {selected.userId === user?.uid && (
                <HapticButton onPress={() => handleDelete(selected)} style={styles.deleteBtn}>
                  <Ionicons name="trash-outline" size={20} color="#E24B4A" />
                </HapticButton>
              )}
            </View>

            <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalScroll}>
              <Image source={{ uri: selected.imageUri }} style={styles.modalImage} />

              {selected.userName && (
                <View style={styles.modalUserRow}>
                  {selected.userPhotoURL ? (
                    <Image source={{ uri: selected.userPhotoURL }} style={styles.modalAvatar} />
                  ) : (
                    <View style={[styles.avatarFallback, { width: 36, height: 36, borderRadius: 18 }]}>
                      <Text style={styles.avatarLetter}>{selected.userName[0]}</Text>
                    </View>
                  )}
                  <View>
                    <Text style={styles.modalUserName}>{selected.userName}</Text>
                    <Text style={styles.modalDate}>{t.myPlants.savedOn} {formatDate(selected.savedAt)}</Text>
                  </View>
                </View>
              )}

              <View style={styles.resultCard}>
                <View style={styles.resultHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.flowerName}>{selected.name}</Text>
                    <View style={styles.sciRow}>
                      <Text style={styles.scientificName}>{selected.scientificName}</Text>
                      {selected.wfo?.verified && (
                        <View style={styles.wfoBadge}>
                          <Ionicons name="checkmark-circle" size={11} color="#0F6E56" />
                          <Text style={styles.wfoBadgeText}>WFO</Text>
                        </View>
                      )}
                    </View>
                    {selected.wfo?.family ? <Text style={styles.familyText}>{selected.wfo.family}</Text> : null}
                    {selected.wfo?.acceptedName ? <Text style={styles.synonymText}>→ {selected.wfo.acceptedName}</Text> : null}
                  </View>
                  <View style={styles.confidenceBadge}>
                    <Text style={styles.confidenceText}>{Math.round((selected.confidence ?? 0) * 100)}%</Text>
                  </View>
                </View>

                {!!selected.description && (
                  <Text style={styles.description}>{selected.description}</Text>
                )}

                {selected.tags?.length > 0 && (
                  <View style={styles.tagRow}>
                    {selected.tags.map((tag) => (
                      <View key={tag} style={styles.tag}>
                        <Text style={styles.tagText}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {[
                  { icon: 'water-outline', label: t.identify.watering, value: selected.care?.watering },
                  { icon: 'sunny-outline', label: t.identify.sunlight, value: selected.care?.sunlight },
                  { icon: 'resize-outline', label: t.identify.height, value: selected.care?.height },
                  { icon: 'globe-outline', label: t.identify.origin, value: selected.care?.origin },
                  { icon: 'calendar-outline', label: t.identify.bloom, value: selected.care?.bloom },
                  { icon: 'leaf-outline', label: t.identify.plantType, value: selected.care?.type },
                ].some(i => i.value) && (
                  <>
                    <View style={styles.divider} />
                    <Text style={styles.sectionLabel}>{t.identify.careInfo}</Text>
                    <View style={styles.careGrid}>
                      {[
                        { icon: 'water-outline', label: t.identify.watering, value: selected.care?.watering },
                        { icon: 'sunny-outline', label: t.identify.sunlight, value: selected.care?.sunlight },
                        { icon: 'resize-outline', label: t.identify.height, value: selected.care?.height },
                        { icon: 'globe-outline', label: t.identify.origin, value: selected.care?.origin },
                        { icon: 'calendar-outline', label: t.identify.bloom, value: selected.care?.bloom },
                        { icon: 'leaf-outline', label: t.identify.plantType, value: selected.care?.type },
                      ].filter(i => i.value).map((item) => (
                        <View key={item.label} style={styles.careItem}>
                          <Ionicons name={item.icon as any} size={16} color="#1D9E75" />
                          <Text style={styles.careLabel}>{item.label}</Text>
                          <Text style={styles.careValue}>{item.value}</Text>
                        </View>
                      ))}
                    </View>
                  </>
                )}
              </View>
              {/* Comments */}
              <View style={styles.commentsSection}>
                <Text style={styles.commentsTitle}>
                  {language === 'tr' ? `Yorumlar (${comments.length})` : `Comments (${comments.length})`}
                </Text>
                {comments.length === 0 && (
                  <Text style={styles.noComments}>
                    {language === 'tr' ? 'Henüz yorum yok. İlk yorumu sen yap!' : 'No comments yet. Be the first!'}
                  </Text>
                )}
                {comments.map((c) => (
                  <View key={c.id} style={styles.commentItem}>
                    {c.userPhotoURL ? (
                      <Image source={{ uri: c.userPhotoURL }} style={styles.commentAvatar} />
                    ) : (
                      <View style={[styles.avatarFallback, { width: 32, height: 32, borderRadius: 16 }]}>
                        <Text style={styles.avatarLetter}>{c.userName[0]}</Text>
                      </View>
                    )}
                    <View style={styles.commentBubble}>
                      <Text style={styles.commentUser}>{c.userName}</Text>
                      <Text style={styles.commentText}>{c.text}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>

            {/* Comment input */}
            <View style={styles.commentInput}>
              <TextInput
                style={styles.commentInputField}
                placeholder={language === 'tr' ? 'Yorum yaz...' : 'Write a comment...'}
                value={commentText}
                onChangeText={setCommentText}
                multiline
                maxLength={300}
              />
              <HapticButton
                style={[styles.sendBtn, (!commentText.trim() || sending) && styles.sendBtnDisabled]}
                onPress={handleSendComment}
                disabled={!commentText.trim() || sending}
              >
                <Ionicons name="send" size={18} color="#fff" />
              </HapticButton>
            </View>
            </KeyboardAvoidingView>
          </SafeAreaView>
        )}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 0.5, borderBottomColor: '#E5E5E5',
  },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#111' },
  countBadge: { backgroundColor: '#E1F5EE', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 },
  countText: { fontSize: 13, fontWeight: '600', color: '#0F6E56' },

  tabs: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 8, borderRadius: 10,
    backgroundColor: '#F5F5F5',
  },
  tabActive: { backgroundColor: '#E1F5EE' },
  tabText: { fontSize: 13, fontWeight: '500', color: '#888' },
  tabTextActive: { color: '#1D9E75', fontWeight: '600' },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  emptySub: { fontSize: 13, color: '#888' },

  list: { padding: 16, gap: 12 },
  card: {
    flexDirection: 'row', borderRadius: 14,
    borderWidth: 0.5, borderColor: '#E5E5E5',
    overflow: 'hidden', backgroundColor: '#fff',
  },
  cardImage: { width: 90, height: 110 },
  cardContent: { flex: 1, padding: 12, justifyContent: 'space-between' },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start' },
  cardName: { fontSize: 15, fontWeight: '600', color: '#111' },
  cardScientific: { fontSize: 12, color: '#888', fontStyle: 'italic' },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  avatar: { width: 20, height: 20, borderRadius: 10 },
  avatarFallback: {
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: '#1D9E75', alignItems: 'center', justifyContent: 'center',
  },
  avatarLetter: { fontSize: 10, fontWeight: '700', color: '#fff' },
  userName: { fontSize: 11, color: '#555', fontWeight: '500' },
  timeAgo: { fontSize: 11, color: '#AAA' },
  cardMeta: { flexDirection: 'row', gap: 10, marginTop: 4 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: '#555' },

  // Modal
  modalContainer: { flex: 1, backgroundColor: '#fff' },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 0.5, borderBottomColor: '#E5E5E5',
  },
  backBtn: { padding: 4, marginRight: 10 },
  modalHeaderTitle: { flex: 1, fontSize: 16, fontWeight: '600', color: '#111' },
  deleteBtn: { padding: 4 },
  modalScroll: { padding: 16, paddingBottom: 40 },
  modalImage: { width: '100%', height: 240, borderRadius: 16, marginBottom: 12 },
  modalUserRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  modalAvatar: { width: 36, height: 36, borderRadius: 18 },
  modalUserName: { fontSize: 14, fontWeight: '600', color: '#111' },
  modalDate: { fontSize: 12, color: '#AAA', marginTop: 1 },

  resultCard: {
    backgroundColor: '#fff', borderRadius: 16,
    borderWidth: 0.5, borderColor: '#E5E5E5', padding: 18,
  },
  resultHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  flowerName: { fontSize: 20, fontWeight: '700', color: '#111' },
  sciRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  scientificName: { fontSize: 13, color: '#888', fontStyle: 'italic' },
  wfoBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 2,
    backgroundColor: '#E1F5EE', borderRadius: 8, paddingHorizontal: 5, paddingVertical: 2,
  },
  wfoBadgeText: { fontSize: 10, fontWeight: '600', color: '#0F6E56' },
  familyText: { fontSize: 11, color: '#1D9E75', marginTop: 2 },
  synonymText: { fontSize: 11, color: '#E08C00', fontStyle: 'italic', marginTop: 1 },
  confidenceBadge: { backgroundColor: '#E1F5EE', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  confidenceText: { fontSize: 13, fontWeight: '600', color: '#0F6E56' },
  description: { fontSize: 13, color: '#555', lineHeight: 20, marginBottom: 12 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { backgroundColor: '#E1F5EE', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { fontSize: 12, fontWeight: '500', color: '#0F6E56' },
  divider: { height: 0.5, backgroundColor: '#E5E5E5', marginVertical: 14 },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: '#888', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  careGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  careItem: {
    width: (width - 80) / 3, backgroundColor: '#F9F9F9', borderRadius: 10,
    borderWidth: 0.5, borderColor: '#E5E5E5', padding: 10, alignItems: 'center', gap: 4,
  },
  careLabel: { fontSize: 10, color: '#888', textAlign: 'center' },
  careValue: { fontSize: 12, fontWeight: '600', color: '#111', textAlign: 'center' },

  commentsSection: { marginTop: 20 },
  commentsTitle: { fontSize: 15, fontWeight: '700', color: '#111', marginBottom: 12 },
  noComments: { fontSize: 13, color: '#AAA', textAlign: 'center', paddingVertical: 16 },
  commentItem: { flexDirection: 'row', gap: 10, marginBottom: 12, alignItems: 'flex-start' },
  commentAvatar: { width: 32, height: 32, borderRadius: 16 },
  commentBubble: { flex: 1, backgroundColor: '#F5F5F5', borderRadius: 12, padding: 10 },
  commentUser: { fontSize: 12, fontWeight: '700', color: '#111', marginBottom: 3 },
  commentText: { fontSize: 13, color: '#333', lineHeight: 18 },

  commentInput: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 10,
    paddingHorizontal: 16, paddingVertical: 10,
    borderTopWidth: 0.5, borderTopColor: '#E5E5E5', backgroundColor: '#fff',
  },
  commentInputField: {
    flex: 1, backgroundColor: '#F5F5F5', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 10,
    fontSize: 14, maxHeight: 100,
  },
  sendBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#1D9E75', alignItems: 'center', justifyContent: 'center',
  },
  sendBtnDisabled: { backgroundColor: '#A8D5C4' },
});
