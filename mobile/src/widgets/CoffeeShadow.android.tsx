import { Box, Column, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, openURL, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { ShadowProps } from './types';

const CoffeeShadow = (props: ShadowProps) => {
  'widget';
  return (
    <Box modifiers={[openURL('dreamsage://'), fillMaxSize(), background('#14233B'), cornerRadius(24), paddingAll(16)]}>
      <Column>
        <Text color="#F5BE5B" style={{ fontSize: 18, fontWeight: '700' }}>{props.headline ?? 'No coffee yet'}</Text>
        <Text color="#E9EEF6" style={{ fontSize: 13 }}>{props.detail ?? 'Log one to see how long it lasts'}</Text>
      </Column>
    </Box>
  );
};
export default createWidget('CoffeeShadow', CoffeeShadow, { headline: 'No coffee yet', detail: 'Log one to see how long it lasts' });
