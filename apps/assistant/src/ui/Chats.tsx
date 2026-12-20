// Earlier conversations, newest first. Tap one to open it again; touch and hold to delete it.

import { Alert, ScrollView, Text } from 'react-native';
import { deleteAllChats, deleteChat, useChats, when, type Chat } from '../chats';
import { LargeTitle, NavBar, NavText, Row, Section, Sheet } from './kit';
import { C, F } from './theme';

export function Chats({ open, onClose, onOpen, openId, onDeleted }: {
  open: boolean; onClose: () => void; onOpen: (chat: Chat) => void; openId: string | null; onDeleted: (all: boolean, id?: string) => void;
}) {
  const chats = useChats();

  function askDelete(c: Chat) {
    Alert.alert('Delete this chat?', 'It will be removed from this phone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { deleteChat(c.id); onDeleted(false, c.id); } },
    ]);
  }

  function askDeleteAll() {
    Alert.alert('Delete all chats?', 'Every saved chat will be removed from this phone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete All', style: 'destructive', onPress: () => { deleteAllChats(); onDeleted(true); } },
    ]);
  }

  return (
    <Sheet open={open} onClose={onClose}>
      <NavBar right={<NavText title="Done" bold onPress={onClose} />} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <LargeTitle title="Chats" />
        {chats.length === 0 ? (
          <Text style={{ fontFamily: F.regular, fontSize: 15.5, lineHeight: 22, color: C.secondary, marginHorizontal: 18 }}>
            Your chats will appear here. They are saved only on this phone.
          </Text>
        ) : (
          <>
            <Section footer="Saved only on this phone. Touch and hold a chat to delete it.">
              {chats.map(c => (
                <Row key={c.id} title={c.title} mayek sub={c.id === openId ? `${when(c.updated)} · Open now` : when(c.updated)}
                  onPress={() => onOpen(c)} onLongPress={() => askDelete(c)} lines={2} chevron />
              ))}
            </Section>
            <Section>
              <Row title="Delete All Chats" danger onPress={askDeleteAll} />
            </Section>
          </>
        )}
      </ScrollView>
    </Sheet>
  );
}
