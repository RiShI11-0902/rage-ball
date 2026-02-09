import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

interface Props {
  size: number;
  color: string;
  expression: 'idle' | 'falling' | 'death';
}

export default React.memo(function PlayerBall({ size, color, expression }: Props) {
  const s = size;
  return (
    <View style={{ width: s, height: s }}>
      <Svg width={s} height={s} viewBox="0 0 32 32">
        <Circle cx="16" cy="16" r="15" fill={color} />
        <Circle cx="11" cy="10" r="7" fill="rgba(255,255,255,0.12)" />
        {expression === 'death' ? (
          <>
            <Line x1="8" y1="9" x2="13" y2="14" stroke="#FFF" strokeWidth="2" strokeLinecap="round" />
            <Line x1="13" y1="9" x2="8" y2="14" stroke="#FFF" strokeWidth="2" strokeLinecap="round" />
            <Line x1="19" y1="9" x2="24" y2="14" stroke="#FFF" strokeWidth="2" strokeLinecap="round" />
            <Line x1="24" y1="9" x2="19" y2="14" stroke="#FFF" strokeWidth="2" strokeLinecap="round" />
            <Path d="M 10 23 Q 16 19 22 23" stroke="#FFF" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <Circle cx="11" cy="13" r="3.5" fill="#FFF" />
            <Circle cx="21" cy="13" r="3.5" fill="#FFF" />
            <Circle
              cx={expression === 'falling' ? 11 : 12}
              cy={expression === 'falling' ? 14 : 13}
              r="2" fill="#111"
            />
            <Circle
              cx={expression === 'falling' ? 21 : 22}
              cy={expression === 'falling' ? 14 : 13}
              r="2" fill="#111"
            />
            {expression === 'idle' && (
              <Path d="M 10 21 Q 16 25 22 21" stroke="#FFF" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            )}
            {expression === 'falling' && (
              <Circle cx="16" cy="23" r="2.5" fill="#FFF" />
            )}
          </>
        )}
      </Svg>
    </View>
  );
});
