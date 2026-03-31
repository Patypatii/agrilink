import React from 'react';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

export default function MapViewComponent({ children, style, initialRegion, region }: any) {
  return (
    <MapView 
      style={style} 
      initialRegion={initialRegion} 
      region={region}
      provider={PROVIDER_GOOGLE}
    >
      {children}
    </MapView>
  );
}

export function MarkerComponent({ coordinate, title, description, pinColor }: any) {
  return (
    <Marker 
      coordinate={coordinate} 
      title={title} 
      description={description} 
      pinColor={pinColor} 
    />
  );
}
