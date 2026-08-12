import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  ImageBackground,
  ImageSourcePropType,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  type ViewStyle,
  Text,
  TextInput,
  View,
} from 'react-native';
import { matchPoiIdFromText } from './conciergeUtils';
import {
  createCrowdFeedPost,
  fetchCrowdFeedPosts,
  mergeSampleAndLive,
  type CrowdFeedPost,
} from './crowdFeedService';
import { royalHaptics } from './royalHaptics';
import { MobileFadeIn, MobilePressableScale } from './MobileAnimated';
import { MobileSkeletonFeed } from './MobileSkeleton';
import { RoyalAvatar } from './components/RoyalAvatar';
import { RoyalButton } from './components/RoyalButton';
import { RoyalCard } from './components/RoyalCard';
import { RoyalEmptyState } from './components/RoyalEmptyState';
import { RoyalFilterChips, type RoyalFilterOption } from './components/RoyalFilterChips';
import { RoyalScreenHeader } from './components/RoyalScreenHeader';
import { royalFonts } from './theme/royalFonts';
import { royalTheme } from './theme/royalTheme';
import { useAppSession } from './navigation/AppSessionContext';

type FeedTab = 'trending' | 'following';

type FeedPost = CrowdFeedPost;

const SAMPLE_POSTS: Omit<FeedPost, 'source'>[] = [
  {
    id: 'post-1',
    username: 'TravelWithSarah',
    location: 'Mirissa Beach, Southern Province',
    time: '2h ago',
    image: require('../assets/home/mirissa.png'),
    title: 'Watching the sky turn into liquid gold over Mirissa! The coconut trees add the perfect silhouette.',
    tags: '#srilanka #mirissa #sunset #beachlife #paradise',
    likes: 382,
    commentsCount: 2,
    comments: [
      { user: 'NomadChris', text: 'This is absolutely stunning Sarah! Is Coconut Tree Hill nearby?' },
      { user: 'ElenaTravels', text: 'Stunning! I am visiting next week, can’t wait!' },
    ],
  },
  {
    id: 'post-2',
    username: 'MaxHeritage',
    location: 'Sigiriya Rock Fortress, Central Province',
    time: '4h ago',
    image: require('../assets/home/sigiriya.png'),
    title: 'Climbed the 1,200 steps at sunrise. Breathtaking views, ancient frescoes, and 5th-century engineering that blows your mind!',
    tags: '#sigiriya #unesco #heritage #history #wanderlust',
    likes: 512,
    commentsCount: 2,
    comments: [
      { user: 'LaraCroft', text: 'Incredible engineering! Did you hire a private guide?' },
      { user: 'MaxHeritage', text: '@LaraCroft Yes, Ceylon Royal hooked us up with an elite private guide!' },
    ],
  },
  {
    id: 'post-3',
    username: 'AriaInMist',
    location: 'Nine Arch Bridge, Ella',
    time: '1d ago',
    image: require('../assets/home/ella.png'),
    title: 'Caught the iconic blue train crossing the Nine Arch Bridge! Mist rolled in right as the train blew its whistle.',
    tags: '#ella #ninearchbridge #srilankatrains #mistyhills #nature',
    likes: 429,
    commentsCount: 1,
    comments: [{ user: 'RailFan', text: 'What a perfect shot with the blue train contrast!' }],
  },
  {
    id: 'post-4',
    username: 'OliverSafaris',
    location: 'Yala National Park, Southern Province',
    time: '2d ago',
    image: require('../assets/pois/yala-national-park/cover.jpg'),
    title: 'Incredible luck today! Spotted a male leopard resting on a tree limb right before sunset.',
    tags: '#yala #safari #leopard #srilankawildlife #naturephotography',
    likes: 673,
    commentsCount: 1,
    comments: [{ user: 'WildLens', text: 'This is National Geographic quality! What lens was this?' }],
  },
];

const feedTabOptions = (tMain: (key: import('./mainAppI18n').MainAppTranslationKey) => string): RoyalFilterOption<FeedTab>[] => [
  { id: 'trending', label: tMain('crowd.tab.trending') },
  { id: 'following', label: tMain('crowd.tab.following') },
];

type RoyalCrowdFeedScreenProps = {
  onOpenPoi?: (poiId: string) => void;
};

export function RoyalCrowdFeedScreen({ onOpenPoi }: RoyalCrowdFeedScreenProps) {
  const { tMain, textAlign, rowDirection } = useAppSession();
  const [posts, setPosts] = useState<FeedPost[]>(SAMPLE_POSTS.map((post) => ({ ...post, source: 'sample' as const })));
  const [feedMode, setFeedMode] = useState<'live' | 'sample' | 'mixed'>('sample');
  const [feedError, setFeedError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<FeedTab>('trending');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [newCommentTexts, setNewCommentTexts] = useState<Record<string, string>>({});
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostLocation, setNewPostLocation] = useState('Colombo');
  const [newPostTags, setNewPostTags] = useState('#srilanka');
  const [newPostImage, setNewPostImage] = useState('');

  const loadFeed = useCallback(async () => {
    const liveResult = await fetchCrowdFeedPosts();
    setFeedError(liveResult.error || null);
    const merged = mergeSampleAndLive(
      SAMPLE_POSTS.map((post) => ({ ...post, source: 'sample' as const })),
      liveResult.posts,
    );
    setPosts(merged.posts);
    setFeedMode(merged.mode);
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      await loadFeed();
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [loadFeed]);

  const handleRefresh = useCallback(() => {
    if (refreshing || loading) return;
    royalHaptics.selection();
    setRefreshing(true);
    void loadFeed().finally(() => {
      setLoading(false);
      setRefreshing(false);
    });
  }, [loadFeed, loading, refreshing]);

  const handleLike = (postId: string) => {
    royalHaptics.light();
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, isLiked: !post.isLiked, likes: post.isLiked ? post.likes - 1 : post.likes + 1 }
          : post,
      ),
    );
  };

  const toggleComments = (postId: string) => {
    setExpandedComments((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const submitComment = (postId: string) => {
    const text = newCommentTexts[postId];
    if (!text?.trim()) return;
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              commentsCount: post.commentsCount + 1,
              comments: [...post.comments, { user: tMain('crowd.you'), text: text.trim() }],
            }
          : post,
      ),
    );
    setNewCommentTexts((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleShare = (post: FeedPost) => {
    Alert.alert(
      tMain('crowd.shareCopiedTitle'),
      tMain('crowd.shareCopiedMessage')
        .replace('{title}', post.title)
        .replace('{location}', post.location)
        .replace('{tags}', post.tags),
    );
  };

  const handleCreatePost = async () => {
    if (!newPostTitle.trim()) return;
    const imageSource: ImageSourcePropType = newPostImage.trim()
      ? { uri: newPostImage.trim() }
      : require('../assets/home/mirissa.png');
    const livePost = await createCrowdFeedPost({
      username: tMain('crowd.you'),
      location: newPostLocation,
      title: newPostTitle.trim(),
      tags: newPostTags.startsWith('#') ? newPostTags : `#${newPostTags}`,
      imageUrl: newPostImage.trim() || undefined,
      coverAssetKey: 'mirissa',
    });
    const newPost: FeedPost = livePost || {
      id: `post-${Date.now()}`,
      username: tMain('crowd.you'),
      location: newPostLocation,
      time: tMain('crowd.justNow'),
      image: imageSource,
      title: newPostTitle.trim(),
      tags: newPostTags.startsWith('#') ? newPostTags : `#${newPostTags}`,
      likes: 1,
      commentsCount: 0,
      comments: [],
      isLiked: true,
      source: 'sample',
    };
    setPosts((prev) => [newPost, ...prev]);
    if (livePost) {
      setFeedMode('live');
      Alert.alert(tMain('crowd.liveBadge'), tMain('crowd.createSuccess'));
    } else {
      Alert.alert(tMain('crowd.previewBadge'), tMain('crowd.createFailed'));
    }
    setNewPostTitle('');
    setNewPostTags('#srilanka');
    setNewPostImage('');
    setShowCreateModal(false);
    setActiveTab('trending');
  };

  const bannerBadge =
    feedMode === 'live'
      ? tMain('crowd.liveBadge')
      : feedMode === 'mixed'
        ? tMain('crowd.mixedBadge')
        : tMain('crowd.previewBadge');
  const bannerNote =
    feedError && feedMode === 'sample'
      ? tMain('crowd.rulesHint')
      : feedMode === 'live'
        ? tMain('crowd.liveNote')
        : feedMode === 'mixed'
          ? tMain('crowd.mixedNote')
          : tMain('crowd.previewNote');

  const visiblePosts = activeTab === 'trending' ? posts : [];

  return (
    <View style={styles.root}>
      <RoyalScreenHeader
        title={tMain('crowd.title')}
        subtitle={tMain('crowd.subtitle')}
        rightSlot={
          <View style={styles.headerActions}>
            <Pressable
              onPress={handleRefresh}
              disabled={refreshing || loading}
              style={[styles.feedPostBtn, (refreshing || loading) && styles.feedPostBtnDisabled]}
              accessibilityLabel={tMain('crowd.refresh')}
            >
              <Ionicons name="refresh" size={18} color={royalTheme.colors.gold} />
            </Pressable>
            <Pressable onPress={() => setShowCreateModal(true)} style={styles.feedPostBtn} accessibilityLabel={tMain('crowd.create')}>
              <Ionicons name="add" size={20} color={royalTheme.colors.gold} />
            </Pressable>
          </View>
        }
      />

      <View style={styles.previewBanner}>
        <Ionicons name={feedMode === 'sample' ? 'sparkles-outline' : 'cloud-done-outline'} size={16} color={royalTheme.colors.gold} />
        <View style={{ flex: 1 }}>
          <Text style={styles.previewBadge}>{bannerBadge}</Text>
          <Text style={styles.previewNote}>{bannerNote}</Text>
        </View>
      </View>

      <RoyalFilterChips options={feedTabOptions(tMain)} active={activeTab} onChange={setActiveTab} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        bounces={Platform.OS !== 'web'}
        overScrollMode="never"
        style={Platform.OS === 'web' ? webScrollStyle : undefined}
        refreshControl={
          Platform.OS === 'web' ? undefined : (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={royalTheme.colors.gold}
              colors={[royalTheme.colors.gold]}
            />
          )
        }
      >
        {loading ? (
          <MobileSkeletonFeed count={3} />
        ) : activeTab === 'following' ? (
          <RoyalEmptyState
            icon="people-outline"
            title={tMain('crowd.following.emptyTitle')}
            text={tMain('crowd.following.emptyText')}
            actionLabel={tMain('crowd.following.action')}
            onAction={() => setActiveTab('trending')}
          />
        ) : (
          visiblePosts.map((post, index) => (
            <MobileFadeIn key={post.id} delay={index * 70}>
              <FeedPostCard
                post={post}
                expanded={Boolean(expandedComments[post.id])}
                commentText={newCommentTexts[post.id] || ''}
                onLike={() => handleLike(post.id)}
                onComment={() => toggleComments(post.id)}
                onShare={() => handleShare(post)}
                onCommentChange={(text) => setNewCommentTexts({ ...newCommentTexts, [post.id]: text })}
                onCommentSubmit={() => submitComment(post.id)}
                onOpenPoi={onOpenPoi}
                tMain={tMain}
                textAlign={textAlign}
              />
            </MobileFadeIn>
          ))
        )}
      </ScrollView>

      {showCreateModal ? (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={[styles.modalHeader, { flexDirection: rowDirection }]}>
              <Text style={[styles.modalTitle, { textAlign }]}>{tMain('crowd.modal.title')}</Text>
              <Pressable onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color="#fff" />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={{ gap: 14 }} style={{ maxHeight: 420 }}>
              <Field label={tMain('crowd.modal.location')} value={newPostLocation} onChangeText={setNewPostLocation} placeholder={tMain('crowd.modal.locationPlaceholder')} textAlign={textAlign} />
              <Field label={tMain('crowd.modal.caption')} value={newPostTitle} onChangeText={setNewPostTitle} placeholder={tMain('crowd.modal.captionPlaceholder')} multiline textAlign={textAlign} />
              <Field label={tMain('crowd.modal.tags')} value={newPostTags} onChangeText={setNewPostTags} placeholder={tMain('crowd.modal.tagsPlaceholder')} textAlign={textAlign} />
              <Field label={tMain('crowd.modal.photoUrl')} value={newPostImage} onChangeText={setNewPostImage} placeholder={tMain('crowd.modal.photoPlaceholder')} textAlign={textAlign} />
            </ScrollView>
            <RoyalButton label={tMain('crowd.modal.share')} icon="sparkles" onPress={() => void handleCreatePost()} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

function FeedPostCard({
  post,
  expanded,
  commentText,
  onLike,
  onComment,
  onShare,
  onCommentChange,
  onCommentSubmit,
  onOpenPoi,
  tMain,
  textAlign,
}: {
  post: FeedPost;
  expanded: boolean;
  commentText: string;
  onLike: () => void;
  onComment: () => void;
  onShare: () => void;
  onCommentChange: (text: string) => void;
  onCommentSubmit: () => void;
  onOpenPoi?: (poiId: string) => void;
  tMain: (key: import('./mainAppI18n').MainAppTranslationKey) => string;
  textAlign: 'left' | 'right';
}) {
  const poiId = matchPoiIdFromText(`${post.location} ${post.title} ${post.tags}`);
  const tagList = post.tags.split(' ').filter((tag) => tag.startsWith('#'));

  return (
    <RoyalCard style={styles.feedCard} contentStyle={styles.feedCardInner}>
      <View style={styles.feedUser}>
        <RoyalAvatar name={post.username} size={42} />
        <View style={{ flex: 1 }}>
          <Text style={styles.feedName}>{post.username}</Text>
          <Pressable
            onPress={() => poiId && onOpenPoi?.(poiId)}
            disabled={!poiId || !onOpenPoi}
            style={styles.locationPill}
          >
            <Ionicons name="location" size={11} color={royalTheme.colors.gold} />
            <Text style={styles.feedMeta}>{post.location}</Text>
            {poiId && onOpenPoi ? <Ionicons name="chevron-forward" size={11} color={royalTheme.colors.goldSoft} /> : null}
          </Pressable>
        </View>
        <Text style={styles.feedTime}>{post.time}</Text>
        {post.source === 'live' ? <View style={styles.livePill}><Text style={styles.livePillText}>{tMain('crowd.postLive')}</Text></View> : null}
      </View>

      <ImageBackground source={post.image} style={styles.feedImage} imageStyle={styles.feedImageRadius}>
        <LinearGradient colors={['rgba(0,0,0,0.04)', 'rgba(0,18,15,0.55)']} style={StyleSheet.absoluteFill} />
        <View style={styles.imageLocation}>
          <Ionicons name="navigate" size={12} color={royalTheme.colors.gold} />
          <Text style={styles.imageLocationText}>{post.location.split(',')[0]}</Text>
        </View>
      </ImageBackground>

      <Text style={[styles.feedTitle, { textAlign }]}>{post.title}</Text>
      <View style={styles.tagRow}>
        {tagList.map((tag) => (
          <View key={tag} style={styles.tagChip}>
            <Text style={styles.tagChipText}>{tag}</Text>
          </View>
        ))}
      </View>

      <View style={styles.feedActions}>
        <MobilePressableScale onPress={onLike} style={styles.actionItem}>
          <Ionicons name={post.isLiked ? 'heart' : 'heart-outline'} size={18} color={post.isLiked ? '#e74c3c' : '#fff'} />
          <Text style={[styles.feedAction, post.isLiked && styles.feedActionLiked]}>{post.likes}</Text>
        </MobilePressableScale>
        <MobilePressableScale onPress={onComment} style={styles.actionItem}>
          <Ionicons name="chatbubble-outline" size={17} color="#fff" />
          <Text style={styles.feedAction}>{post.commentsCount}</Text>
        </MobilePressableScale>
        <MobilePressableScale onPress={onShare} style={styles.actionItem}>
          <Ionicons name="share-social-outline" size={17} color="#fff" />
          <Text style={styles.feedAction}>{tMain('crowd.share')}</Text>
        </MobilePressableScale>
      </View>

      {expanded ? (
        <View style={styles.commentsSection}>
          <View style={styles.commentList}>
            {post.comments.map((comment, index) => (
              <View key={index} style={styles.commentRow}>
                <RoyalAvatar name={comment.user} size={24} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.commentUser}>{comment.user}</Text>
                  <Text style={styles.commentText}>{comment.text}</Text>
                </View>
              </View>
            ))}
            {post.comments.length === 0 ? (
              <Text style={[styles.noComments, { textAlign }]}>{tMain('crowd.noComments')}</Text>
            ) : null}
          </View>
          <View style={styles.commentInputRow}>
            <TextInput
              value={commentText}
              onChangeText={onCommentChange}
              placeholder={tMain('crowd.commentPlaceholder')}
              placeholderTextColor="rgba(255,255,255,0.4)"
              style={[styles.commentInput, { textAlign }]}
            />
            <Pressable onPress={onCommentSubmit} style={styles.commentSendBtn}>
              <Text style={styles.commentSendText}>{tMain('crowd.send')}</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </RoyalCard>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  textAlign,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  multiline?: boolean;
  textAlign?: 'left' | 'right';
}) {
  return (
    <View>
      <Text style={[styles.label, textAlign ? { textAlign } : null]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="rgba(255,255,255,0.3)"
        multiline={multiline}
        style={[styles.modalInput, multiline && { minHeight: 80, textAlignVertical: 'top' }, textAlign ? { textAlign } : null]}
      />
    </View>
  );
}

const webScrollStyle: ViewStyle | undefined = Platform.OS === 'web'
  ? ({ overscrollBehavior: 'contain' } as ViewStyle)
  : undefined;

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 18, paddingTop: 12 },
  previewBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(244,183,68,0.22)',
    backgroundColor: 'rgba(244,183,68,0.08)',
  },
  previewBadge: {
    color: royalTheme.colors.gold,
    fontSize: 11,
    fontFamily: royalFonts.uiBlack,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  previewNote: {
    color: royalTheme.colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
    fontFamily: royalFonts.ui,
  },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  scroll: { gap: 16, paddingBottom: 130, paddingTop: 4 },
  feedPostBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(244,183,68,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(244,183,68,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedPostBtnDisabled: { opacity: 0.45 },
  feedCard: { borderRadius: 22 },
  feedCardInner: { padding: 14, gap: 10 },
  feedUser: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  feedName: { color: royalTheme.colors.text, fontFamily: royalFonts.uiExtraBold, fontSize: 14 },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: royalTheme.radius.pill,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    backgroundColor: royalTheme.colors.goldSurface,
  },
  feedMeta: { color: royalTheme.colors.textMuted, fontSize: 10, fontFamily: royalFonts.uiSemiBold },
  feedTime: { color: royalTheme.colors.gold, fontSize: 11, fontFamily: royalFonts.uiBold },
  livePill: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(74,222,128,0.35)', backgroundColor: 'rgba(74,222,128,0.12)', paddingHorizontal: 8, paddingVertical: 3, marginLeft: 6 },
  livePillText: { color: '#4ade80', fontSize: 9, fontFamily: royalFonts.uiBlack, letterSpacing: 1 },
  feedImage: { height: 220, borderRadius: 16, overflow: 'hidden' },
  feedImageRadius: { width: '100%', height: '100%', borderRadius: 16 },
  imageLocation: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: royalTheme.radius.pill,
    backgroundColor: 'rgba(0,18,15,0.72)',
    borderWidth: 1,
    borderColor: royalTheme.colors.borderStrong,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  imageLocationText: { color: royalTheme.colors.goldOnDark, fontSize: 10, fontFamily: royalFonts.uiExtraBold },
  feedTitle: { color: royalTheme.colors.text, fontSize: 14, lineHeight: 21, fontFamily: royalFonts.uiSemiBold },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tagChip: {
    borderRadius: royalTheme.radius.pill,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    backgroundColor: royalTheme.colors.goldSurface,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  tagChipText: { color: royalTheme.colors.gold, fontSize: 10, fontFamily: royalFonts.uiExtraBold },
  feedActions: { flexDirection: 'row', gap: 18, marginTop: 4 },
  feedAction: { color: 'rgba(255,255,255,0.78)', fontSize: 12, marginLeft: 6, fontFamily: royalFonts.uiBold },
  feedActionLiked: { color: '#e74c3c', fontFamily: royalFonts.uiExtraBold },
  actionItem: { flexDirection: 'row', alignItems: 'center' },
  commentsSection: { marginTop: 6, borderTopWidth: 1, borderTopColor: royalTheme.colors.border, paddingTop: 12 },
  commentList: { gap: 10, marginBottom: 12 },
  commentRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  commentUser: { color: royalTheme.colors.gold, fontFamily: royalFonts.uiExtraBold, fontSize: 11 },
  commentText: { color: royalTheme.colors.text, fontSize: 12, lineHeight: 17, fontFamily: royalFonts.ui, marginTop: 2 },
  noComments: { color: royalTheme.colors.textFaint, fontSize: 11, fontStyle: 'italic', fontFamily: royalFonts.ui },
  commentInputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  commentInput: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    backgroundColor: royalTheme.colors.surface,
    color: royalTheme.colors.text,
    paddingHorizontal: 12,
    fontSize: 12,
    fontFamily: royalFonts.ui,
  },
  commentSendBtn: {
    backgroundColor: royalTheme.colors.gold,
    paddingHorizontal: 14,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentSendText: { color: '#071512', fontFamily: royalFonts.uiExtraBold, fontSize: 12 },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.85)',
    zIndex: 1000,
    justifyContent: 'center',
    padding: 18,
  },
  modalContent: {
    backgroundColor: royalTheme.colors.backgroundDeep,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: royalTheme.colors.borderStrong,
    padding: 20,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: royalTheme.colors.border,
    paddingBottom: 12,
  },
  modalTitle: { color: royalTheme.colors.text, fontSize: 18, fontFamily: royalFonts.uiExtraBold },
  label: { color: royalTheme.colors.textMuted, fontSize: 11, marginBottom: 4, fontFamily: royalFonts.uiBold },
  modalInput: {
    minHeight: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    backgroundColor: royalTheme.colors.surface,
    color: royalTheme.colors.text,
    paddingHorizontal: 12,
    fontSize: 13,
    fontFamily: royalFonts.ui,
  },
});
