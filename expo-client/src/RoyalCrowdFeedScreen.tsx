import AsyncStorage from '@react-native-async-storage/async-storage';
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
  Share,
  StyleSheet,
  type ViewStyle,
  Text,
  TextInput,
  View,
} from 'react-native';
import { loadMobileUser } from './AuthStorage';
import { matchPoiIdFromText } from './conciergeUtils';
import {
  addCrowdCommentRemote,
  createCrowdFeedPost,
  fetchBlockedAuthorsRemote,
  fetchCrowdFeedPosts,
  fetchPostEngagementRemote,
  fetchUserFollowsRemote,
  getAuthenticatedCrowdUser,
  mergeSampleAndLive,
  reportCrowdContentRemote,
  toggleBlockAuthorRemote,
  toggleCrowdLikeRemote,
  toggleUserFollowRemote,
  type CrowdFeedPost,
  type CrowdReportReason,
} from './crowdFeedService';
import { trackEvent } from './analytics';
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

const STABLE_GUEST_ID_KEY = 'ceylon_stable_guest_id_v1';
const CROWD_COMMENTS_KEY = 'ceylon_crowd_comments_v2';
const REPORTED_POSTS_KEY = 'ceylon_reported_posts_v1';
const BLOCKED_AUTHORS_KEY = 'ceylon_blocked_authors_v1';
const crowdAccountStateKey = (userId: string) => `ceylon_crowd_account_v2_${userId}`;

type CrowdAccountState = {
  likedPostIds: string[];
  followedAuthorIds: string[];
};

type PersistedComment = { id: string; userId: string; user: string; text: string };

async function resolveStableUser(): Promise<{ userId: string; displayName: string; isAuthenticated: boolean }> {
  const authed = getAuthenticatedCrowdUser();
  if (authed) {
    return { userId: authed.uid, displayName: authed.displayName, isAuthenticated: true };
  }
  const user = await loadMobileUser().catch(() => null);
  if (user?.id) {
    return { userId: user.id, displayName: user.name || 'Royal Traveler', isAuthenticated: false };
  }
  const existingGuest = await AsyncStorage.getItem(STABLE_GUEST_ID_KEY).catch(() => null);
  if (existingGuest) {
    return { userId: existingGuest, displayName: 'Guest Explorer', isAuthenticated: false };
  }
  const generated = `guest_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  await AsyncStorage.setItem(STABLE_GUEST_ID_KEY, generated).catch(() => undefined);
  return { userId: generated, displayName: 'Guest Explorer', isAuthenticated: false };
}

const SAMPLE_POSTS: Omit<FeedPost, 'source'>[] = [
  {
    id: 'post-1',
    authorId: 'curated_travelwithsarah',
    username: 'TravelWithSarah',
    location: 'Mirissa Beach, Southern Province',
    time: 'Curated',
    image: require('../assets/home/mirissa.png'),
    title: 'Watching the sky turn into liquid gold over Mirissa! The coconut trees add the perfect silhouette.',
    tags: '#srilanka #mirissa #sunset #beachlife #paradise',
    likes: 0,
    commentsCount: 0,
    comments: [],
  },
  {
    id: 'post-2',
    authorId: 'curated_maxheritage',
    username: 'MaxHeritage',
    location: 'Sigiriya Rock Fortress, Central Province',
    time: 'Curated',
    image: require('../assets/home/sigiriya.png'),
    title: 'Climbed the 1,200 steps at sunrise. Breathtaking views, ancient frescoes, and 5th-century engineering.',
    tags: '#sigiriya #unesco #heritage #history #srilanka',
    likes: 0,
    commentsCount: 0,
    comments: [],
  },
  {
    id: 'post-3',
    authorId: 'curated_ariainmist',
    username: 'AriaInMist',
    location: 'Nine Arch Bridge, Ella',
    time: 'Curated',
    image: require('../assets/home/ella.png'),
    title: 'Caught the iconic blue train crossing the Nine Arch Bridge as mist rolled across the tea hills.',
    tags: '#ella #ninearchbridge #srilankatrains #mistyhills #nature',
    likes: 0,
    commentsCount: 0,
    comments: [],
  },
  {
    id: 'post-4',
    authorId: 'curated_oliversafaris',
    username: 'OliverSafaris',
    location: 'Yala National Park, Southern Province',
    time: 'Curated',
    image: require('../assets/pois/yala-national-park/cover.jpg'),
    title: 'Spotted a male leopard resting on a tree limb right before sunset on an early-evening Yala safari.',
    tags: '#yala #safari #leopard #srilankawildlife #nature',
    likes: 0,
    commentsCount: 0,
    comments: [],
  },
];

const SAMPLE_POSTS_FR: Omit<FeedPost, 'source'>[] = [
  {
    id: 'post-1',
    authorId: 'curated_travelwithsarah',
    username: 'TravelWithSarah',
    location: 'Plage de Mirissa, Province du Sud',
    time: 'Sélection',
    image: require('../assets/home/mirissa.png'),
    title: 'Admirer le ciel devenir or liquide au-dessus de Mirissa ! Les cocotiers dessinent une silhouette parfaite.',
    tags: '#srilanka #mirissa #coucherdesoleil #plage #paradis',
    likes: 0,
    commentsCount: 0,
    comments: [],
  },
  {
    id: 'post-2',
    authorId: 'curated_maxheritage',
    username: 'MaxHeritage',
    location: 'Rocher de Sigiriya, Province du Centre',
    time: 'Sélection',
    image: require('../assets/home/sigiriya.png'),
    title: 'Ascension des 1 200 marches au lever du soleil. Vue époustouflante, fresques anciennes et génie architectural du Ve siècle.',
    tags: '#sigiriya #unesco #patrimoine #histoire #voyage',
    likes: 0,
    commentsCount: 0,
    comments: [],
  },
  {
    id: 'post-3',
    authorId: 'curated_ariainmist',
    username: 'AriaInMist',
    location: 'Pont aux Neuf Arches, Ella',
    time: 'Sélection',
    image: require('../assets/home/ella.png'),
    title: 'Le mythique train bleu traversant le pont aux Neuf Arches au cœur des collines brumeuses de thé.',
    tags: '#ella #pontauxneufarches #train #montagnes #nature',
    likes: 0,
    commentsCount: 0,
    comments: [],
  },
  {
    id: 'post-4',
    authorId: 'curated_oliversafaris',
    username: 'OliverSafaris',
    location: 'Parc national de Yala, Province du Sud',
    time: 'Sélection',
    image: require('../assets/pois/yala-national-park/cover.jpg'),
    title: 'Observation d’un léopard mâle sur une branche juste avant le coucher du soleil lors d’un safari à Yala.',
    tags: '#yala #safari #leopard #faunesrilanka #photo',
    likes: 0,
    commentsCount: 0,
    comments: [],
  },
];

function getSamplePosts(language: string) {
  return (language === 'fr' ? SAMPLE_POSTS_FR : SAMPLE_POSTS).map((post) => ({
    ...post,
    source: 'sample' as const,
  }));
}

const feedTabOptions = (tMain: (key: import('./mainAppI18n').MainAppTranslationKey) => string): RoyalFilterOption<FeedTab>[] => [
  { id: 'trending', label: tMain('crowd.tab.trending') },
  { id: 'following', label: tMain('crowd.tab.following') },
];

type RoyalCrowdFeedScreenProps = {
  onOpenPoi?: (poiId: string) => void;
  highlightPostId?: string | null;
  onHighlightHandled?: () => void;
};

export function RoyalCrowdFeedScreen({ onOpenPoi, highlightPostId, onHighlightHandled }: RoyalCrowdFeedScreenProps) {
  const { language, tMain, textAlign, rowDirection } = useAppSession();
  const [posts, setPosts] = useState<FeedPost[]>(() => getSamplePosts(language));
  const [focusedPostId, setFocusedPostId] = useState<string | null>(highlightPostId ?? null);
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
  const [activeUserId, setActiveUserId] = useState<string>('guest');
  const [activeDisplayName, setActiveDisplayName] = useState<string>('Guest Explorer');
  const [isFirebaseAuthed, setIsFirebaseAuthed] = useState<boolean>(false);
  const [likedPostIds, setLikedPostIds] = useState<string[]>([]);
  const [followedAuthorIds, setFollowedAuthorIds] = useState<string[]>([]);
  const [persistedComments, setPersistedComments] = useState<Record<string, PersistedComment[]>>({});
  const [reportedPostIds, setReportedPostIds] = useState<string[]>([]);
  const [blockedAuthorIds, setBlockedAuthorIds] = useState<string[]>([]);
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(REPORTED_POSTS_KEY).catch(() => null),
      AsyncStorage.getItem(BLOCKED_AUTHORS_KEY).catch(() => null),
    ]).then(([rawRep, rawBlk]) => {
      try {
        if (rawRep) {
          const parsed = JSON.parse(rawRep);
          if (Array.isArray(parsed)) setReportedPostIds(parsed.map(String));
        }
        if (rawBlk) {
          const parsed = JSON.parse(rawBlk);
          if (Array.isArray(parsed)) setBlockedAuthorIds(parsed.map(String));
        }
      } catch {
        /* ignore */
      }
    });
    fetchBlockedAuthorsRemote().then((res) => {
      if (res.ok && res.targetIds.length) {
        setBlockedAuthorIds((prev) => Array.from(new Set([...prev, ...res.targetIds])));
      }
    }).catch(() => undefined);
  }, []);

  const submitReport = (post: FeedPost, reason: CrowdReportReason) => {
    const isFr = language === 'fr';
    const next = Array.from(new Set([...reportedPostIds, post.id]));
    setReportedPostIds(next);
    AsyncStorage.setItem(REPORTED_POSTS_KEY, JSON.stringify(next)).catch(() => undefined);
    void reportCrowdContentRemote({
      targetType: 'post',
      targetId: post.id,
      reason,
      details: `Reported post by ${post.username}`,
    }).then((res) => {
      trackEvent('ugc_report_submitted', { reason, synced: res.ok });
    });
    showToast(
      isFr
        ? 'Signalement envoyé à la modération et publication masquée.'
        : 'Report sent to moderation team and post hidden from your feed.',
    );
  };

  const handleReportPost = (post: FeedPost) => {
    royalHaptics.light();
    const isFr = language === 'fr';
    Alert.alert(
      isFr ? 'Signaler cette publication' : 'Report post',
      isFr ? 'Sélectionnez un motif de signalement :' : 'Choose a reason for our moderation team:',
      [
        { text: isFr ? 'Spam' : 'Spam', onPress: () => submitReport(post, 'spam') },
        { text: isFr ? 'Arnaque' : 'Scam / Fraud', onPress: () => submitReport(post, 'scam') },
        { text: isFr ? 'Contenu inapproprié' : 'Inappropriate content', onPress: () => submitReport(post, 'inappropriate') },
        { text: isFr ? 'Harcèlement' : 'Harassment', onPress: () => submitReport(post, 'harassment') },
        { text: isFr ? 'Annuler' : 'Cancel', style: 'cancel' },
      ],
    );
  };

  const handleBlockAuthor = (post: FeedPost) => {
    royalHaptics.light();
    const isFr = language === 'fr';
    const next = Array.from(new Set([...blockedAuthorIds, post.authorId]));
    setBlockedAuthorIds(next);
    AsyncStorage.setItem(BLOCKED_AUTHORS_KEY, JSON.stringify(next)).catch(() => undefined);
    void toggleBlockAuthorRemote(post.authorId, true).then((res) => {
      trackEvent('ugc_user_blocked', { synced: res.ok });
    });
    showToast(
      isFr
        ? `${post.username} a été bloqué sur vos appareils.`
        : `${post.username} has been blocked across your account.`,
    );
  };

  const persistAccountState = useCallback(async (userId: string, next: CrowdAccountState) => {
    await AsyncStorage.setItem(crowdAccountStateKey(userId), JSON.stringify(next)).catch(() => undefined);
  }, []);

  const applyPersistedOverlay = useCallback(
    (
      basePosts: FeedPost[],
      likedIds: string[],
      commentsMap: Record<string, PersistedComment[]>,
    ): FeedPost[] => {
      const likedSet = new Set(likedIds);
      return basePosts.map((post) => {
        const extraComments = commentsMap[post.id] || [];
        const isLiked = likedSet.has(post.id);
        return {
          ...post,
          isLiked,
          likes: post.likes + (isLiked ? 1 : 0),
          comments: [...post.comments, ...extraComments],
          commentsCount: post.commentsCount + extraComments.length,
        };
      });
    },
    [],
  );

  useEffect(() => {
    if (!highlightPostId) return;
    setFocusedPostId(highlightPostId);
    setActiveTab('trending');
    setExpandedComments((prev) => ({ ...prev, [highlightPostId]: true }));
    onHighlightHandled?.();
  }, [highlightPostId, onHighlightHandled]);

  const showSyncError = (msg: string) => {
    setSyncError(msg);
    setTimeout(() => setSyncError((cur) => (cur === msg ? null : cur)), 4000);
  };

  const toggleFollow = async (targetAuthorId: string) => {
    royalHaptics.light();
    const isCurrentlyFollowed = followedAuthorIds.includes(targetAuthorId);
    const prevFollows = followedAuthorIds;
    const nextFollows = isCurrentlyFollowed
      ? prevFollows.filter((id) => id !== targetAuthorId)
      : [...prevFollows, targetAuthorId];

    setFollowedAuthorIds(nextFollows);
    if (isFirebaseAuthed) {
      const res = await toggleUserFollowRemote(targetAuthorId, !isCurrentlyFollowed);
      if (!res.ok) {
        setFollowedAuthorIds(prevFollows);
        showSyncError(
          language === 'fr'
            ? 'Impossible d’enregistrer cet abonnement. Vérifiez votre connexion.'
            : 'Could not save follow update. Please check your connection and try again.',
        );
        return;
      }
    }
    void persistAccountState(activeUserId, { likedPostIds, followedAuthorIds: nextFollows });
  };

  const loadFeed = useCallback(async () => {
    const [{ userId, displayName, isAuthenticated }, liveResult, rawComments, remoteFollows] = await Promise.all([
      resolveStableUser(),
      fetchCrowdFeedPosts(20, { language }),
      AsyncStorage.getItem(CROWD_COMMENTS_KEY).catch(() => null),
      fetchUserFollowsRemote(),
    ]);
    setActiveUserId(userId);
    setActiveDisplayName(displayName);
    setIsFirebaseAuthed(isAuthenticated);

    let acct: CrowdAccountState = { likedPostIds: [], followedAuthorIds: [] };
    try {
      const rawAcct = await AsyncStorage.getItem(crowdAccountStateKey(userId));
      if (rawAcct) {
        const parsed = JSON.parse(rawAcct) as Partial<CrowdAccountState>;
        acct = {
          likedPostIds: Array.isArray(parsed.likedPostIds) ? parsed.likedPostIds.map(String) : [],
          followedAuthorIds: Array.isArray(parsed.followedAuthorIds) ? parsed.followedAuthorIds.map(String) : [],
        };
      }
    } catch {
      /* ignore corrupted cache */
    }

    // Authoritative Firestore state overwrites stale local cache so cross-device unfollows sync cleanly.
    const resolvedFollows = isAuthenticated && remoteFollows.ok ? remoteFollows.targetUids : acct.followedAuthorIds;
    setFollowedAuthorIds(resolvedFollows);

    let commentsMap: Record<string, PersistedComment[]> = {};
    try {
      if (rawComments) {
        const parsed = JSON.parse(rawComments);
        if (parsed && typeof parsed === 'object') commentsMap = parsed;
      }
    } catch {
      /* ignore corrupted cache */
    }
    setPersistedComments(commentsMap);

    setFeedError(liveResult.error || null);
    const merged = mergeSampleAndLive(getSamplePosts(language), liveResult.posts);
    const livePostIds = merged.posts.filter((p) => p.source === 'live').map((p) => p.id);
    const remoteEngagement = await fetchPostEngagementRemote(livePostIds);

    // Authoritative Firestore likes overwrite stale local likes for live posts so cross-device unlikes sync cleanly.
    const resolvedLikedIds = isAuthenticated && remoteEngagement.ok
      ? [
          ...acct.likedPostIds.filter((id) => !livePostIds.includes(id)),
          ...livePostIds.filter((id) => remoteEngagement.byPost[id]?.userLiked),
        ]
      : acct.likedPostIds;
    setLikedPostIds(resolvedLikedIds);

    if (isAuthenticated && (remoteFollows.ok || remoteEngagement.ok)) {
      void persistAccountState(userId, { likedPostIds: resolvedLikedIds, followedAuthorIds: resolvedFollows });
    }

    const enrichedPosts = merged.posts.map((post) => {
      const remote = remoteEngagement.byPost[post.id];
      const isLiked = resolvedLikedIds.includes(post.id);
      const localExtraComments = post.source === 'live' && remoteEngagement.ok
        ? []
        : (commentsMap[post.id] || []);
      const combinedComments = [...post.comments, ...(remote?.comments || []), ...localExtraComments];
      return {
        ...post,
        isLiked,
        likes: post.likes + (isLiked ? 1 : 0),
        comments: combinedComments,
        commentsCount: combinedComments.length,
      };
    });

    setPosts(enrichedPosts);
    setFeedMode(merged.mode);
  }, [language, persistAccountState]);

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

  const handleLike = async (postId: string) => {
    royalHaptics.light();
    const targetPost = posts.find((p) => p.id === postId);
    const alreadyLiked = likedPostIds.includes(postId);
    const prevLikedIds = likedPostIds;
    const nextLikedIds = alreadyLiked
      ? prevLikedIds.filter((id) => id !== postId)
      : [...prevLikedIds, postId];

    setLikedPostIds(nextLikedIds);
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, isLiked: !alreadyLiked, likes: Math.max(0, post.likes + (alreadyLiked ? -1 : 1)) }
          : post,
      ),
    );

    if (isFirebaseAuthed && targetPost?.source === 'live') {
      const res = await toggleCrowdLikeRemote(postId, !alreadyLiked);
      if (!res.ok) {
        // Roll back optimistic state and surface error visibly
        setLikedPostIds(prevLikedIds);
        setPosts((prev) =>
          prev.map((post) =>
            post.id === postId
              ? { ...post, isLiked: alreadyLiked, likes: Math.max(0, post.likes + (alreadyLiked ? 1 : -1)) }
              : post,
          ),
        );
        showSyncError(
          language === 'fr'
            ? 'Impossible d’enregistrer le J’aime. Veuillez réessayer.'
            : 'Could not save like. Please check your connection and try again.',
        );
        return;
      }
    }
    void persistAccountState(activeUserId, { likedPostIds: nextLikedIds, followedAuthorIds });
  };

  const toggleComments = (postId: string) => {
    setExpandedComments((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const submitComment = async (postId: string) => {
    const text = newCommentTexts[postId];
    if (!text?.trim()) return;
    const targetPost = posts.find((p) => p.id === postId);
    const entry: PersistedComment = {
      id: `cmt-${Date.now()}`,
      userId: activeUserId,
      user: activeDisplayName || tMain('crowd.you'),
      text: text.trim(),
    };

    if (isFirebaseAuthed && targetPost?.source === 'live') {
      const res = await addCrowdCommentRemote(postId, entry.user, entry.text);
      if (!res.ok || !res.comment) {
        showSyncError(
          language === 'fr'
            ? 'Impossible de publier le commentaire. Veuillez réessayer.'
            : 'Could not post comment. Please check your connection and try again.',
        );
        return;
      }
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                commentsCount: post.commentsCount + 1,
                comments: [...post.comments, res.comment!],
              }
            : post,
        ),
      );
      setNewCommentTexts((prev) => ({ ...prev, [postId]: '' }));
      return;
    }

    const nextMap: Record<string, PersistedComment[]> = {
      ...persistedComments,
      [postId]: [...(persistedComments[postId] || []), entry],
    };
    setPersistedComments(nextMap);
    AsyncStorage.setItem(CROWD_COMMENTS_KEY, JSON.stringify(nextMap)).catch(() => undefined);

    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              commentsCount: post.commentsCount + 1,
              comments: [...post.comments, entry],
            }
          : post,
      ),
    );
    setNewCommentTexts((prev) => ({ ...prev, [postId]: '' }));
  };

  const showToast = (msg: string) => {
    setShareToast(msg);
    setTimeout(() => setShareToast((cur) => (cur === msg ? null : cur)), 2800);
  };

  const handleShare = async (post: FeedPost) => {
    royalHaptics.light();
    const baseOrigin =
      Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://torism-8b895.web.app';
    const shareUrl = `${baseOrigin}/?post=${encodeURIComponent(post.id)}`;
    const shareMessage = `${post.title}\n${post.location}\n${post.tags}\n${shareUrl}`;
    const isFr = language === 'fr';

    if (Platform.OS !== 'web') {
      try {
        await Share.share({ title: post.location, message: shareMessage });
        return;
      } catch {
        /* fallback below */
      }
    }

    if (typeof navigator !== 'undefined') {
      const nav = navigator as Navigator & { share?: (data: { title?: string; text?: string; url?: string }) => Promise<void> };
      if (typeof nav.share === 'function') {
        try {
          await nav.share({ title: `Ceylon Royal Travels — ${post.location}`, text: `${post.title} ${post.tags}`, url: shareUrl });
          return;
        } catch (err: any) {
          if (err?.name === 'AbortError') return;
        }
      }
      if (nav.clipboard && typeof nav.clipboard.writeText === 'function') {
        try {
          await nav.clipboard.writeText(shareMessage);
          showToast(isFr ? 'Publication copiée dans le presse-papiers' : 'Post link copied to clipboard');
          return;
        } catch {
          /* fallback below */
        }
      }
    }

    Alert.alert(tMain('crowd.shareCopiedTitle'), shareMessage);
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
      authorId: activeUserId,
      username: activeDisplayName || tMain('crowd.you'),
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

  const moderatedPosts = posts.filter(
    (post) => !reportedPostIds.includes(post.id) && !blockedAuthorIds.includes(post.authorId),
  );
  const baseVisible =
    activeTab === 'trending'
      ? moderatedPosts
      : moderatedPosts.filter((post) => followedAuthorIds.includes(post.authorId));
  const visiblePosts = focusedPostId
    ? [...baseVisible].sort((a, b) => (a.id === focusedPostId ? -1 : b.id === focusedPostId ? 1 : 0))
    : baseVisible;

  return (
    <View style={styles.root}>
      <RoyalScreenHeader
        title={tMain('crowd.title')}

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

      {shareToast ? (
        <View style={styles.shareToast}>
          <Ionicons name="checkmark-circle" size={16} color={royalTheme.colors.gold} />
          <Text style={styles.shareToastText}>{shareToast}</Text>
        </View>
      ) : null}

      {syncError ? (
        <View style={styles.errorToast} accessibilityRole="alert">
          <Ionicons name="alert-circle" size={16} color="#ff9d9d" />
          <Text style={styles.errorToastText}>{syncError}</Text>
        </View>
      ) : null}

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
        ) : activeTab === 'following' && visiblePosts.length === 0 ? (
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
                language={language}
                isHighlighted={focusedPostId === post.id}
                isFollowing={followedAuthorIds.includes(post.authorId)}
                onToggleFollow={() => void toggleFollow(post.authorId)}
                expanded={Boolean(expandedComments[post.id])}
                commentText={newCommentTexts[post.id] || ''}
                onLike={() => void handleLike(post.id)}
                onComment={() => toggleComments(post.id)}
                onShare={() => void handleShare(post)}
                onReport={() => handleReportPost(post)}
                onBlock={() => handleBlockAuthor(post)}
                onCommentChange={(text) => setNewCommentTexts({ ...newCommentTexts, [post.id]: text })}
                onCommentSubmit={() => void submitComment(post.id)}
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
  language,
  isHighlighted,
  isFollowing,
  onToggleFollow,
  expanded,
  commentText,
  onLike,
  onComment,
  onShare,
  onReport,
  onBlock,
  onCommentChange,
  onCommentSubmit,
  onOpenPoi,
  tMain,
  textAlign,
}: {
  post: FeedPost;
  language: string;
  isHighlighted?: boolean;
  isFollowing: boolean;
  onToggleFollow: () => void;
  expanded: boolean;
  commentText: string;
  onLike: () => void;
  onComment: () => void;
  onShare: () => void;
  onReport: () => void;
  onBlock: () => void;
  onCommentChange: (text: string) => void;
  onCommentSubmit: () => void;
  onOpenPoi?: (poiId: string) => void;
  tMain: (key: import('./mainAppI18n').MainAppTranslationKey) => string;
  textAlign: 'left' | 'right';
}) {
  const poiId = matchPoiIdFromText(`${post.location} ${post.title} ${post.tags}`);
  const tagList = post.tags.split(' ').filter((tag) => tag.startsWith('#'));
  const isFr = language === 'fr';

  return (
    <RoyalCard style={[styles.feedCard, isHighlighted && styles.feedCardHighlighted]} contentStyle={styles.feedCardInner}>
      {isHighlighted ? (
        <View style={styles.sharedBadge}>
          <Ionicons name="link-outline" size={12} color={royalTheme.colors.gold} />
          <Text style={styles.sharedBadgeText}>{isFr ? 'Publication partagée' : 'Shared post'}</Text>
        </View>
      ) : null}
      <View style={styles.feedUser}>
        <RoyalAvatar name={post.username} size={42} />
        <View style={{ flex: 1 }}>
          <View style={styles.nameRow}>
            <Text style={styles.feedName} numberOfLines={1}>{post.username}</Text>
            <Pressable
              onPress={onToggleFollow}
              accessibilityRole="button"
              accessibilityState={{ selected: isFollowing }}
              hitSlop={7} style={[styles.followPill, isFollowing && styles.followPillActive]}
            >
              <Text style={[styles.followPillText, isFollowing && styles.followPillTextActive]}>
                {isFollowing ? (isFr ? 'Suivi' : 'Following') : (isFr ? 'Suivre' : 'Follow')}
              </Text>
            </Pressable>
          </View>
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
      </View>

      <ImageBackground source={post.image} style={styles.feedImage} imageStyle={styles.feedImageRadius}>
        <LinearGradient colors={['rgba(0,0,0,0.04)', 'rgba(0,18,15,0.55)']} style={StyleSheet.absoluteFill} />
        <View style={{position:'absolute',right:12,top:12,backgroundColor:'#041c18e8',borderRadius:16}}>
        {post.source === 'live' ? (
          <View style={styles.livePill}><Text style={styles.livePillText}>{tMain('crowd.postLive')}</Text></View>
        ) : (
          <View style={styles.curatedPill}><Text style={styles.curatedPillText}>{isFr ? 'Exemple' : 'Curated'}</Text></View>
        )}
        </View>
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
        <MobilePressableScale onPress={onLike} style={styles.actionItem} pressableStyle={{flexDirection:'row',alignItems:'center',justifyContent:'center'}}>
          <Ionicons name={post.isLiked ? 'heart' : 'heart-outline'} size={18} color={post.isLiked ? '#e74c3c' : '#fff'} />
          <Text style={[styles.feedAction, post.isLiked && styles.feedActionLiked]}>{post.likes}</Text>
        </MobilePressableScale>
        <MobilePressableScale onPress={onComment} style={styles.actionItem} pressableStyle={{flexDirection:'row',alignItems:'center',justifyContent:'center'}}>
          <Ionicons name="chatbubble-outline" size={17} color="#fff" />
          <Text style={styles.feedAction}>{post.commentsCount}</Text>
        </MobilePressableScale>
        <MobilePressableScale onPress={onShare} style={styles.actionItem} pressableStyle={{flexDirection:'row',alignItems:'center',justifyContent:'center'}}>
          <Ionicons name="share-social-outline" size={17} color="#fff" />
          <Text style={styles.feedAction}>{tMain('crowd.share')}</Text>
        </MobilePressableScale>
        <View style={{ flex: 1 }} />
        <Pressable onPress={onReport} accessibilityRole="button" accessibilityLabel={isFr ? 'Signaler' : 'Report post'} style={styles.modActionBtn}>
          <Ionicons name="flag-outline" size={15} color="rgba(255,255,255,0.58)" />
        </Pressable>
        <Pressable onPress={onBlock} accessibilityRole="button" accessibilityLabel={isFr ? 'Bloquer' : 'Block user'} style={styles.modActionBtn}>
          <Ionicons name="ban-outline" size={15} color="rgba(255,255,255,0.58)" />
        </Pressable>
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
  root: { flex: 1, width:'100%',maxWidth:680,alignSelf:'center',paddingHorizontal: 16, paddingTop: 12 },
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
  shareToast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 14,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(244,183,68,0.35)',
    backgroundColor: 'rgba(8,34,27,0.95)',
  },
  shareToastText: { color: '#FFFFFF', fontSize: 12, fontFamily: royalFonts.uiSemiBold },
  errorToast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 14,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,157,157,0.45)',
    backgroundColor: 'rgba(60,14,14,0.92)',
  },
  errorToastText: { color: '#ffd4d4', fontSize: 12, fontFamily: royalFonts.uiSemiBold, flex: 1 },
  scroll: { gap: 16, paddingBottom: 28, paddingTop: 4 },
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
  feedCardHighlighted: { borderColor: royalTheme.colors.gold, borderWidth: 1.5 },
  sharedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(244,183,68,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(244,183,68,0.35)',
  },
  sharedBadgeText: { color: royalTheme.colors.goldSoft, fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 0.6 },
  feedCardInner: { padding: 14, gap: 10 },
  feedUser: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  feedName: { flexShrink:1, color: royalTheme.colors.text, fontFamily: royalFonts.uiExtraBold, fontSize: 14 },
  followPill: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(244,183,68,0.34)',
    backgroundColor: 'rgba(244,183,68,0.08)',
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  followPillActive: {
    borderColor: royalTheme.colors.gold,
    backgroundColor: royalTheme.colors.gold,
  },
  followPillText: { color: royalTheme.colors.goldSoft, fontSize: 10, fontFamily: royalFonts.uiBold },
  followPillTextActive: { color: royalTheme.colors.goldOnDark, fontFamily: royalFonts.uiBlack },
  curatedPill: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(244,183,68,0.28)',
    backgroundColor: 'rgba(244,183,68,0.10)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginLeft: 6,
  },
  curatedPillText: { color: royalTheme.colors.goldSoft, fontSize: 9, fontFamily: royalFonts.uiBold, letterSpacing: 0.6 },
  locationPill: {flexDirection:'row',alignItems:'center',gap:4,minHeight:28},
  feedMeta: { flexShrink:1, color: royalTheme.colors.textMuted, fontSize: 12, fontFamily: royalFonts.uiSemiBold },
  feedTime: { color: royalTheme.colors.gold, fontSize: 11, fontFamily: royalFonts.uiBold },
  livePill: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(74,222,128,0.35)', backgroundColor: 'rgba(74,222,128,0.12)', paddingHorizontal: 8, paddingVertical: 3, marginLeft: 6 },
  livePillText: { color: '#4ade80', fontSize: 9, fontFamily: royalFonts.uiBlack, letterSpacing: 1 },
  feedImage: { aspectRatio: 1.36, width:'100%', borderRadius: 16, overflow: 'hidden' },
  feedImageRadius: { width: '100%', height: '100%', borderRadius: 16 },
  imageLocation: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: royalTheme.radius.pill,
    backgroundColor: 'rgba(0,18,15,0.88)',
    borderWidth: 1,
    borderColor: 'rgba(244,183,68,0.38)',
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  imageLocationText: { color: '#FFFFFF', fontSize: 11, fontFamily: royalFonts.uiBold },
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
  feedActions: { flexDirection: 'row',alignItems:'center',flexWrap:'wrap', gap: 3, marginTop: 4 },
  feedAction: { color: 'rgba(255,255,255,0.78)', fontSize: 12, marginLeft: 6, fontFamily: royalFonts.uiBold },
  feedActionLiked: { color: '#e74c3c', fontFamily: royalFonts.uiExtraBold },
  actionItem: { minWidth:44, minHeight:44 },
  modActionBtn: { width:44,height:44,alignItems:'center',justifyContent:'center',padding: 6, borderRadius: 12 },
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
