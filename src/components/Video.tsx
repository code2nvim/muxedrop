import {
  PlaylistActions,
  QueueActions,
  ResultActions,
} from "@/components/Actions.tsx";
import {
  useIndexedPlaylist,
  useResults,
  useVideoInfo,
  useVideoTarget,
} from "@/utils/innertube.ts";
import { playNextAtom, usePlaying, useQueue } from "@/utils/queue.ts";
import { useStyle } from "@/utils/style.ts";
import { useEventListener } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import { atom, useAtomValue, useSetAtom } from "jotai";
import { selectAtom } from "jotai/utils";
import { useEffect } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { withUniwind } from "uniwind";

const StyledVideoView = withUniwind(VideoView);

export function VideoPlayer() {
  const { uid, vid } = usePlaying();
  const { target } = useVideoTarget(vid);
  const playNext = useSetAtom(playNextAtom);

  const player = useVideoPlayer(target ?? "", (player) => {
    player.staysActiveInBackground = true;
    player.play();
  });

  useEffect(() => {
    if (target) {
      player.currentTime = 0;
      player.play();
    }
  }, [target, player, uid]);

  useEventListener(player, "playToEnd", () => {
    playNext();
  });

  return (
    <View className={vid ? "aspect-video" : "hidden"}>
      <StyledVideoView
        className="size-full"
        fullscreenOptions={{ enable: true }}
        player={player}
      />
    </View>
  );
}

function useVideoFrom(uid: string, from: string) {
  const results = useResults();
  const playlist = useIndexedPlaylist(from ?? "");
  const { queue, playing } = useQueue();

  if (from === "search") {
    const vid = results?.find((video) => video.uid === uid)?.vid;
    return { vid, playing: "" };
  } else if (from === "queue") {
    const vid = queue.find((video) => video.uid === uid)?.vid;
    return { vid, playing };
  } else {
    const vid = playlist?.find((video) => video.uid === uid)?.vid;
    return { vid, playing: "" };
  }
}

const expandedAtom = atom<string>();

export function VideoCard({ uid, from }: { uid: string; from: string }) {
  const style = useStyle();

  const { vid, playing } = useVideoFrom(uid, from);
  const info = useVideoInfo(vid ?? "");

  const expand = useAtomValue(
    selectAtom(expandedAtom, (expanded) => expanded === uid),
  );
  const setExpanded = useSetAtom(expandedAtom);

  return (
    <Pressable
      style={{ ...style }}
      className={`text-md gap-2 rounded-md border p-2 ${
        uid === playing && "opacity-70"
      }`}
      onPress={() => setExpanded(expand ? undefined : uid)}
    >
      <View className="w-full flex-row gap-2">
        <Image
          source={{ uri: info?.basic_info.thumbnail?.[0].url }}
          style={{ width: 96 }}
          className="aspect-video"
          resizeMode="cover"
        />
        <View className="flex-1 justify-between">
          <Text
            className="text-black dark:text-white"
            numberOfLines={expand ? undefined : 1}
          >
            {info?.basic_info.title ?? (
              <Text className="text-xs">Loading...</Text>
            )}
          </Text>
          <View className="flex-row items-center justify-between gap-2">
            <Text
              className="flex-1 text-black dark:text-white"
              numberOfLines={1}
            >
              {info?.basic_info.author}
            </Text>
            <Text className="text-black dark:text-white">
              {info?.basic_info.upload_date?.substring(0, 10)}
            </Text>
          </View>
        </View>
      </View>
      {expand && <VideoAction uid={uid} from={from} />}
    </Pressable>
  );
}

function VideoAction({ uid, from }: { uid: string; from: string }) {
  if (from === "search") {
    return <ResultActions uid={uid} />;
  } else if (from === "queue") {
    return <QueueActions uid={uid} />;
  } else {
    return <PlaylistActions uid={uid} from={from} />;
  }
}
