import { StyleSheet, Text, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import MapView, { Marker, PROVIDER_GOOGLE, Callout } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';

const MapVi = () => {
  const [location, setLocation] = useState(null);
  const [markers, setMarkers] = useState([]);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = () => {
    Geolocation.getCurrentPosition((loc) => {
      setLocation(loc.coords);
    });
  };

  const handleMapPress = (event) => {
    const coordinate = event.nativeEvent.coordinate;
    setMarkers(prev => [...prev, coordinate]);
  };

  return (
    <View style={styles.main}>
      {location && (
        <MapView
          style={styles.map}
          provider={PROVIDER_GOOGLE}
          initialRegion={{
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.1,
            longitudeDelta: 0.1,
          }}
          showsCompass={true}
          mapType='hybrid'
          userInterfaceStyle='light'
          showsTraffic={true}
          showsIndoors={true}
          showsUserLocation={true}
          onPress={handleMapPress}
        >
          {markers.map((marker, index) => (
            <Marker
              key={index}
              coordinate={marker}
              draggable={true}
              onDragEnd={(e) => {
                const newCoord = e.nativeEvent.coordinate;
                setMarkers(prev => {
                  const updated = [...prev];
                  updated[index] = newCoord;
                  return updated;
                });
              }}

            >
              <Callout>
                <Text>Latitude: {marker.latitude.toFixed(4)}</Text>
                <Text>Longitude: {marker.longitude.toFixed(4)}</Text>
              </Callout>
            </Marker>
          ))}
        </MapView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  main: {flex: 1,},
  map: {...StyleSheet.absoluteFillObject},
 
});

export default MapVi;
