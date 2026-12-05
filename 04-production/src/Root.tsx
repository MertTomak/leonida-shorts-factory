import React from "react";
import { Composition, Still } from "remotion";
import type { AnimationData, CarouselData, CheatData } from "./types";
import { CarouselCards, CARD_SEC, ScrollCardVideo } from "./carousel/Carousel";
import { scrollIllDuration } from "./carousel/ScrollCardIllustration";
import { CheatSheet, CheatVideo, CHEAT_SEC, cheatDuration } from "./cheat/CheatSheet";
import { Animation, animationDuration } from "./animation/Animation";
import { IllustrationCatalog, IllustrationCatalog2 } from "./illustration/Catalog";
import fightCarousel from "../examples/fight-carousel.json";
import fightCheat from "../examples/fight-cheat.json";
import fightAnimation from "../examples/fight-animation.json";
import mapList from "../examples/map-list.json";
import { MapList, listDuration, type ListData } from "./list/MapList";

const FPS = 30;

// Templates. Default data comes from the sample content in examples/;
// real content is passed with --props=<file.json>.
export const RemotionRoot: React.FC = () => (
  <>
    {/* Carousel: each frame is one card (for PNGs use --frames=0-N) */}
    <Composition
      id="CarouselCards"
      component={CarouselCards}
      fps={FPS}
      width={1080}
      height={1350}
      durationInFrames={10}
      defaultProps={fightCarousel as { data: CarouselData }}
      calculateMetadata={({ props }) => ({ durationInFrames: props.data.cardList.length })}
    />
    {/* The carousel's YouTube Shorts version: vertical scroll-card video */}
    <Composition
      id="ScrollCardVideo"
      component={ScrollCardVideo}
      fps={FPS}
      width={1080}
      height={1920}
      durationInFrames={300}
      defaultProps={fightCarousel as { data: CarouselData }}
      calculateMetadata={({ props }) => ({
        durationInFrames: props.data.styleObj === "illustration" ? scrollIllDuration(props.data, FPS) : Math.round(props.data.cardList.length * CARD_SEC * FPS),
      })}
    />
    {/* Cheat sheet: single image */}
    <Still id="CheatSheet" component={CheatSheet} width={1080} height={1350} defaultProps={fightCheat as { data: CheatData }} />
    {/* Cheat sheet: slowly zooming vertical Reels */}
    <Composition
      id="CheatVideo"
      component={CheatVideo}
      fps={FPS}
      width={1080}
      height={1920}
      durationInFrames={Math.round(CHEAT_SEC * FPS)}
      defaultProps={fightCheat as { data: CheatData }}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.round(cheatDuration(props.data) * FPS) })}
    />
    {/* Animated explainer: 3D scene, mascots, kinetic captions */}
    <Composition
      id="Animation"
      component={Animation}
      fps={FPS}
      width={1080}
      height={1920}
      durationInFrames={900}
      defaultProps={fightAnimation as { data: AnimationData }}
      calculateMetadata={({ props }) => ({ durationInFrames: animationDuration(props.data, FPS) })}
    />
    {/* Map list Shorts: an "N items" list on the neon Leonida map */}
    <Composition
      id="MapList"
      component={MapList}
      fps={FPS}
      width={1080}
      height={1920}
      durationInFrames={900}
      defaultProps={mapList as unknown as { data: ListData }}
      calculateMetadata={({ props }) => ({ durationInFrames: listDuration(props.data) })}
    />
    {/* Catalog of the illustration-style drawing library (for checking only) */}
    <Still id="IllustrationCatalog" component={IllustrationCatalog} width={1080} height={1920} />
    <Still id="IllustrationCatalog2" component={IllustrationCatalog2} width={1080} height={1920} />
  </>
);
