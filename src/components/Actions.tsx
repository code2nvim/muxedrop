import { useIndexedPlaylist, useResults } from "@/utils/innertube.ts";
import {
  enqueueAtom,
  playAtom,
  playQueueAtom,
  removeVideoAtom,
} from "@/utils/queue.ts";
import { useStyle } from "@/utils/style.ts";
import { randomUUID } from "expo-crypto";
import { Text } from "expo-router/react-navigation";
import { SymbolView, SymbolViewProps } from "expo-symbols";
import { useSetAtom } from "jotai/react";
import { ReactElement } from "react";
import { Pressable, View } from "react-native";

export function PlaylistActions({ uid, from }: { uid: string; from: string }) {
  const playlist = useIndexedPlaylist(from ?? "") ?? [];
  const playQueue = useSetAtom(playQueueAtom);

  const vid = playlist.find((video) => video.uid === uid)?.vid;

  return (
    <View className="w-full flex-row gap-2 pt-1">
      <Text className="hidden">{uid}</Text>

      <Action
        label="Play"
        symbol={<SymbolView name={{ android: "play_circle" }} />}
        action={() => playQueue([{ uid, vid: vid! }], uid)}
      />

      <Action
        label="Playlist"
        symbol={<SymbolView name={{ android: "playlist_play" }} />}
        action={() => playQueue(playlist, uid)}
      />

      <Action
        label="More"
        symbol={<SymbolView name={{ android: "menu" }} />}
        action={() => {}}
      />
    </View>
  );
}

export function ResultActions({ uid }: { uid: string }) {
  const playQueue = useSetAtom(playQueueAtom);
  const enqueue = useSetAtom(enqueueAtom);

  const results = useResults();
  const vid = results?.find((video) => video.uid === uid)?.vid;

  return (
    <View className="w-full flex-row gap-2 pt-1">
      <Text className="hidden">{uid}</Text>

      <Action
        label="Play"
        symbol={<SymbolView name={{ android: "play_circle" }} />}
        action={() => playQueue([{ uid, vid: vid! }], uid)}
      />

      <Action
        label="Enqueue"
        symbol={<SymbolView name={{ android: "queue" }} />}
        action={() => enqueue({ uid: randomUUID(), vid: vid! })}
      />

      <Action
        label="More"
        symbol={<SymbolView name={{ android: "menu" }} />}
        action={() => {}}
      />
    </View>
  );
}

export function QueueActions({ uid }: { uid: string }) {
  const play = useSetAtom(playAtom);
  const remove = useSetAtom(removeVideoAtom);

  return (
    <View className="w-full flex-row gap-2 pt-1">
      <Text className="hidden">{uid}</Text>

      <Action
        label="Play"
        symbol={<SymbolView name={{ android: "play_circle" }} />}
        action={() => play(uid)}
      />

      <Action
        label="Remove"
        symbol={<SymbolView name={{ android: "delete" }} />}
        action={() => remove(uid)}
      />

      <Action
        label="More"
        symbol={<SymbolView name={{ android: "menu" }} />}
        action={() => {}}
      />
    </View>
  );
}

function Action({
  action,
  label,
  symbol,
}: {
  action: () => void;
  label: string;
  symbol: ReactElement<SymbolViewProps>;
}) {
  const style = useStyle();

  return (
    <Pressable
      style={{ ...style }}
      className="flex-1 flex-row items-center justify-center gap-1 rounded-md border p-1"
      onPress={action}
    >
      {symbol}
      <Text className="text-black dark:text-white">{label}</Text>
    </Pressable>
  );
}
