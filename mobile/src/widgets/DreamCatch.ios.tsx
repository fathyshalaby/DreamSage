import { Image, Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';
import type { DreamProps } from './types';

const DreamCatch = (props: DreamProps, env: WidgetEnvironment) => {
  'widget';
  const root = [containerBackground('#35160B', 'widget'), widgetURL('nightcrumb://dream/new')];
  if (env.widgetFamily === 'accessoryCircular') {
    return <VStack modifiers={root}><Image systemName="pencil.and.scribble" size={22} /></VStack>;
  }
  if (env.widgetFamily === 'accessoryRectangular') {
    return (
      <VStack alignment="leading" modifiers={root}>
        <Text modifiers={[font({ weight: 'semibold', size: 15 })]}>What did you dream?</Text>
        <Text modifiers={[font({ size: 13 })]}>Tap before it fades</Text>
      </VStack>
    );
  }
  return (
    <VStack alignment="leading" spacing={8} modifiers={root}>
      <Image systemName="pencil.and.scribble" size={24} color="#FFD24A" />
      <Text modifiers={[font({ size: 18, weight: 'black', design: 'rounded' }), foregroundStyle('#FFD24A')]}>{props.prompt ?? 'What did you dream?'}</Text>
    </VStack>
  );
};
export default createWidget('DreamCatch', DreamCatch, { prompt: 'What did you dream?' });
