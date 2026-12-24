import { Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';
import type { CrumbProps } from './types';

const CoffeeCrumbs = (props: CrumbProps, env: WidgetEnvironment) => {
  'widget';
  const headline = props.headline ?? 'No coffee yet';
  const detail = props.detail ?? 'Log one to see how long it lasts';
  const lock = env.widgetFamily !== 'systemSmall';
  if (env.widgetFamily === 'accessoryInline') return <Text>{headline}</Text>;
  return (
    <VStack alignment="leading" spacing={4} modifiers={[containerBackground('#FFD24A', 'widget'), widgetURL('nightcrumb://')]}>
      <Text modifiers={lock ? [font({ size: 15, weight: 'semibold' })] : [font({ size: 19, weight: 'bold' }), foregroundStyle('#35160B')]}>{headline}</Text>
      <Text modifiers={lock ? [font({ size: 13 })] : [font({ size: 13 }), foregroundStyle('#35160B')]}>{detail}</Text>
    </VStack>
  );
};
export default createWidget('CoffeeCrumbs', CoffeeCrumbs, { headline: 'No coffee yet', detail: 'Log one to see how long it lasts' });
