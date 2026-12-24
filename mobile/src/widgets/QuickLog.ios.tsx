import { Button, HStack, Image, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { buttonStyle, containerBackground, font, foregroundStyle, frame } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';
import type { QuickLogProps } from './types';

/** Taps are queued inside the widget, so logging works while the app is closed. The app collects them when it opens. */
const QuickLog = (props: QuickLogProps, env: WidgetEnvironment) => {
  'widget';
  const queue = props.queue ?? [];
  const total = (props.today ?? 0) + queue.length;
  const items = [
    { kind: 'coffee', icon: 'cup.and.saucer.fill' as const, label: 'Coffee' },
    { kind: 'sweet', icon: 'birthday.cake.fill' as const, label: 'Sweet' },
    { kind: 'fastfood', icon: 'takeoutbag.and.cup.and.straw.fill' as const, label: 'Fast food' },
    { kind: 'alcohol', icon: 'wineglass.fill' as const, label: 'Alcohol' },
  ];
  const cell = (i: (typeof items)[number]) => (
    <Button key={i.kind} target={i.kind} modifiers={[buttonStyle('plain')]}
      onPress={() => ({ ...props, queue: [...queue, { kind: i.kind, at: Date.now() }] })}>
      <VStack spacing={4} modifiers={[frame({ minWidth: 56, minHeight: 48 })]}>
        <Image systemName={i.icon} size={22} color="#F5BE5B" />
        <Text modifiers={[font({ size: 11, weight: 'medium' }), foregroundStyle('#E9EEF6')]}>{i.label}</Text>
      </VStack>
    </Button>
  );
  const status = total === 0 ? 'Tap what you had' : `${total} logged today`;
  return (
    <VStack spacing={6} modifiers={[containerBackground('#22364F', 'widget')]}>
      {env.widgetFamily === 'systemSmall' ? (
        <VStack spacing={4}>
          <HStack>{cell(items[0])}<Spacer />{cell(items[1])}</HStack>
          <HStack>{cell(items[2])}<Spacer />{cell(items[3])}</HStack>
        </VStack>
      ) : (
        <HStack>{cell(items[0])}<Spacer />{cell(items[1])}<Spacer />{cell(items[2])}<Spacer />{cell(items[3])}</HStack>
      )}
      <Text modifiers={[font({ size: 12 }), foregroundStyle('#F0B3AE')]}>{status}</Text>
    </VStack>
  );
};
export default createWidget('QuickLog', QuickLog, { queue: [], today: 0 });
