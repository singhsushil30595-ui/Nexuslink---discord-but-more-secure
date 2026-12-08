import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase.ts';
import type {
  User,
  Community,
  Channel,
  Message,
  DirectConversation,
  DirectMessage,
  CommunityMember,
} from '../types/index.ts';

export const firestoreService = {
  /**
   * Save or update permanent user profile in cloud Firestore
   */
  async saveUserProfile(user: User): Promise<void> {
    const path = `users/${user.id}`;
    try {
      const userRef = doc(db, 'users', user.id);
      await setDoc(
        userRef,
        {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          email: user.email || '',
          phoneNumber: user.phoneNumber || '',
          avatarUrl: user.avatarUrl || '',
          avatarColor: user.avatarColor || '#7c3aed',
          bio: user.bio || '',
          status: user.status || 'online',
          customStatus: user.customStatus || '',
          discoverableByContact: user.discoverableByContact !== false,
          createdAt: user.createdAt || Date.now(),
          updatedAt: Date.now(),
        },
        { merge: true }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  /**
   * Retrieve a permanent user profile by ID
   */
  async getUserProfile(userId: string): Promise<User | null> {
    const path = `users/${userId}`;
    try {
      const userRef = doc(db, 'users', userId);
      const snapshot = await getDoc(userRef);
      if (!snapshot.exists()) return null;
      const data = snapshot.data();
      return {
        id: data.id || userId,
        username: data.username || 'user',
        displayName: data.displayName || 'PulseGrid User',
        email: data.email,
        phoneNumber: data.phoneNumber,
        avatarUrl: data.avatarUrl,
        avatarColor: data.avatarColor || '#7c3aed',
        bio: data.bio || '',
        status: data.status || 'offline',
        customStatus: data.customStatus || '',
        createdAt: data.createdAt || Date.now(),
        blockedUserIds: [],
        discoverableByContact: data.discoverableByContact !== false,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  /**
   * Find registered user by verified phone number (exact match)
   */
  async findUserByPhone(phoneNumber: string): Promise<User | null> {
    const path = 'users';
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('phoneNumber', '==', phoneNumber), limit(1));
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) return null;
      const docSnap = querySnapshot.docs[0];
      const data = docSnap.data();
      return {
        id: data.id || docSnap.id,
        username: data.username,
        displayName: data.displayName,
        email: data.email,
        phoneNumber: data.phoneNumber,
        avatarUrl: data.avatarUrl,
        avatarColor: data.avatarColor || '#7c3aed',
        bio: data.bio || '',
        status: data.status || 'offline',
        customStatus: data.customStatus || '',
        createdAt: data.createdAt || Date.now(),
        blockedUserIds: [],
        discoverableByContact: data.discoverableByContact !== false,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  /**
   * Find registered user by unique username (@handle)
   */
  async findUserByUsername(username: string): Promise<User | null> {
    const cleanUsername = username.replace(/^@/, '').toLowerCase();
    const path = 'users';
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('username', '==', cleanUsername), limit(1));
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) return null;
      const docSnap = querySnapshot.docs[0];
      const data = docSnap.data();
      return {
        id: data.id || docSnap.id,
        username: data.username,
        displayName: data.displayName,
        email: data.email,
        phoneNumber: data.phoneNumber,
        avatarUrl: data.avatarUrl,
        avatarColor: data.avatarColor || '#7c3aed',
        bio: data.bio || '',
        status: data.status || 'offline',
        customStatus: data.customStatus || '',
        createdAt: data.createdAt || Date.now(),
        blockedUserIds: [],
        discoverableByContact: data.discoverableByContact !== false,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  /**
   * Search registered users by username or display name
   */
  async searchRegisteredUsers(searchTerm: string, currentUserId: string): Promise<User[]> {
    const path = 'users';
    try {
      const usersRef = collection(db, 'users');
      const snapshot = await getDocs(usersRef);
      const term = searchTerm.toLowerCase().trim();
      const results: User[] = [];

      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.id === currentUserId) return;
        const uName = (data.username || '').toLowerCase();
        const dName = (data.displayName || '').toLowerCase();
        const phone = data.phoneNumber || '';

        if (uName.includes(term) || dName.includes(term) || phone.includes(term)) {
          results.push({
            id: data.id || docSnap.id,
            username: data.username,
            displayName: data.displayName,
            email: data.email,
            phoneNumber: data.phoneNumber,
            avatarUrl: data.avatarUrl,
            avatarColor: data.avatarColor || '#7c3aed',
            bio: data.bio || '',
            status: data.status || 'offline',
            customStatus: data.customStatus || '',
            createdAt: data.createdAt || Date.now(),
            blockedUserIds: [],
            discoverableByContact: data.discoverableByContact !== false,
          });
        }
      });

      return results;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  /**
   * Save a community to Firestore
   */
  async saveCommunity(community: Community): Promise<void> {
    const path = `communities/${community.id}`;
    try {
      const ref = doc(db, 'communities', community.id);
      await setDoc(
        ref,
        {
          id: community.id,
          name: community.name,
          description: community.description,
          iconUrl: community.iconUrl || '',
          ownerId: community.ownerId,
          visibility: community.visibility || 'public',
          memberCount: community.memberCount || 1,
          createdAt: community.createdAt || Date.now(),
        },
        { merge: true }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  /**
   * Save a channel to Firestore
   */
  async saveChannel(communityId: string, channel: Channel): Promise<void> {
    const path = `communities/${communityId}/channels/${channel.id}`;
    try {
      const ref = doc(db, 'communities', communityId, 'channels', channel.id);
      await setDoc(
        ref,
        {
          id: channel.id,
          communityId,
          name: channel.name,
          topic: channel.topic || '',
          type: channel.type,
          isPrivate: Boolean(channel.isPrivate),
          position: channel.position || 0,
        },
        { merge: true }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  /**
   * Save a channel message to Firestore
   */
  async saveMessage(channelId: string, message: Message): Promise<void> {
    const path = `channels/${channelId}/messages/${message.id}`;
    try {
      const ref = doc(db, 'channels', channelId, 'messages', message.id);
      await setDoc(ref, {
        id: message.id,
        channelId,
        authorId: message.authorId,
        authorName: message.authorName,
        authorAvatar: message.authorAvatar || '',
        authorColor: message.authorColor || '#7c3aed',
        content: message.content,
        isPinned: Boolean(message.isPinned),
        isEdited: Boolean(message.isEdited),
        reactions: message.reactions || {},
        createdAt: message.createdAt || Date.now(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  /**
   * Save a direct conversation to Firestore
   */
  async saveDirectConversation(conversation: DirectConversation): Promise<void> {
    const path = `direct_conversations/${conversation.id}`;
    try {
      const ref = doc(db, 'direct_conversations', conversation.id);
      await setDoc(
        ref,
        {
          id: conversation.id,
          participantIds: conversation.participantIds,
          isGroup: Boolean(conversation.isGroup),
          name: conversation.name || '',
          lastMessage: conversation.lastMessage || '',
          updatedAt: conversation.updatedAt || Date.now(),
          createdAt: conversation.createdAt || Date.now(),
        },
        { merge: true }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  /**
   * Save a message within a direct conversation
   */
  async saveDirectMessage(conversationId: string, message: Message): Promise<void> {
    const path = `direct_conversations/${conversationId}/messages/${message.id}`;
    try {
      const ref = doc(db, 'direct_conversations', conversationId, 'messages', message.id);
      await setDoc(ref, {
        id: message.id,
        conversationId,
        authorId: message.authorId,
        authorName: message.authorName,
        authorAvatar: message.authorAvatar || '',
        authorColor: message.authorColor || '#7c3aed',
        content: message.content,
        createdAt: message.createdAt || Date.now(),
      });

      // Update parent conversation's lastMessage and timestamp
      const convRef = doc(db, 'direct_conversations', conversationId);
      await updateDoc(convRef, {
        lastMessage: message.content.slice(0, 200),
        updatedAt: message.createdAt || Date.now(),
      }).catch(() => {});
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  /**
   * Subscribe to real-time channel messages
   */
  subscribeChannelMessages(channelId: string, callback: (messages: Message[]) => void): () => void {
    const path = `channels/${channelId}/messages`;
    try {
      const q = query(collection(db, 'channels', channelId, 'messages'), orderBy('createdAt', 'asc'), limit(100));
      return onSnapshot(
        q,
        (snapshot) => {
          const msgs: Message[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            msgs.push({
              id: data.id || docSnap.id,
              authorId: data.authorId,
              authorName: data.authorName,
              authorAvatar: data.authorAvatar,
              authorColor: data.authorColor || '#7c3aed',
              content: data.content,
              isPinned: Boolean(data.isPinned),
              isEdited: Boolean(data.isEdited),
              reactions: data.reactions || {},
              readBy: data.readBy || [],
              createdAt: data.createdAt || Date.now(),
            });
          });
          callback(msgs);
        },
        (error) => {
          handleFirestoreError(error, OperationType.GET, path);
        }
      );
    } catch (error) {
      console.warn('Could not establish real-time channel listener:', error);
      return () => {};
    }
  },

  /**
   * Subscribe to direct conversations for the current user
   */
  subscribeDirectConversations(
    userId: string,
    callback: (conversations: DirectConversation[]) => void
  ): () => void {
    const path = 'direct_conversations';
    try {
      const q = query(
        collection(db, 'direct_conversations'),
        where('participantIds', 'array-contains', userId)
      );
      return onSnapshot(
        q,
        (snapshot) => {
          const list: DirectConversation[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            list.push({
              id: data.id || docSnap.id,
              type: (data.type || (data.isGroup ? 'group' : 'direct')) as 'direct' | 'group',
              participantIds: data.participantIds || [],
              isGroup: Boolean(data.isGroup),
              name: data.name,
              lastMessage: data.lastMessage,
              lastMessageSnippet: data.lastMessage || data.lastMessageSnippet || '',
              updatedAt: data.updatedAt || Date.now(),
              createdAt: data.createdAt || Date.now(),
              unreadCount: 0,
            });
          });
          // Sort by latest updatedAt descending
          list.sort((a, b) => b.updatedAt - a.updatedAt);
          callback(list);
        },
        (error) => {
          handleFirestoreError(error, OperationType.GET, path);
        }
      );
    } catch (error) {
      console.warn('Could not establish direct conversations listener:', error);
      return () => {};
    }
  },

  /**
   * Delete user account permanently from Firestore
   */
  async deleteAccount(userId: string): Promise<void> {
    const path = `users/${userId}`;
    try {
      await deleteDoc(doc(db, 'users', userId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },
};
