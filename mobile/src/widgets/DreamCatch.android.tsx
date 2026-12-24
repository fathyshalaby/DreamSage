import { Box, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, openURL, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { DreamProps } from './types';

const DreamCatch = (props: DreamProps) => {
  'widget';
  return (
    <Box modifiers={[openURL('nightcrumb://dream/new'), fillMaxSize(), background('#35160B'), cornerRadius(24), paddingAll(16)]}>
      <Text color="#FFD24A" style={{ fontSize: 18, fontWeight: '900' }}>{props.prompt ?? 'What did you dream?'}</Text>
    </Box>
  );
};
export default createWidget('DreamCatch', DreamCatch, { prompt: 'What did you dream?' });
