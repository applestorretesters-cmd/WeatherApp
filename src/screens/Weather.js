

import {
  View,
  TextInput,
  Button,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { useRoute, useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_KEY = 'e9f46e1a365bd71fed9b5f9876263f6e';

const Weather = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { cityName: initialCityName } = route.params || {};

  const [city, setCity] = useState(initialCityName || '');
  const [weather, setWeather] = useState(null);
  const [cityList, setCityList] = useState([]); // Store searched cities

  const getWeather = async (cityName) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric`
      );
      const json = await res.json();

      if (json.cod === 200) {
        setWeather(json);

        // Only add if it's not already in the list
        // if (!cityList.some(item => item.name === json.name)) {
        //   setCityList(prev => [...prev, json]);
        // }
        if (!cityList.some(item => item.name === json.name)) {
  const updatedList = [...cityList, json];
  setCityList(updatedList);
  saveToStorage(updatedList);
}

      } else {
        alert('City not found.');
      }
    } catch (error) {
      console.error('Error fetching weather:', error);
    }
  };

  const handleSelectCity = (selected) => {
    navigation.navigate('Home', {
      selectedCity: {
        name: selected.name,
        lat: selected.coord.lat,
        lon: selected.coord.lon,
        country: selected.sys.country,
      },
    });
  };

//   useEffect(() => {
//     if (city) getWeather(city);
//   }, []);
useEffect(() => {
  loadStoredCities();
  if (city) getWeather(city);
}, []);


const loadStoredCities = async () => {
  try {
    const stored = await AsyncStorage.getItem('searchedCities');
    if (stored) {
      setCityList(JSON.parse(stored));
    }
  } catch (e) {
    console.log('Error loading cities:', e);
  }
};
const saveToStorage = async (list) => {
  try {
    await AsyncStorage.setItem('searchedCities', JSON.stringify(list));
  } catch (e) {
    console.log('Error saving cities:', e);
  }
};
  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Search city..."
        value={city}
        onChangeText={setCity}
        style={styles.input}
      />
      <Button title="Search" onPress={() => getWeather(city)} color={'blue'} />

      <Text style={[styles.txt, { marginTop: 30, fontSize: 18 }]}>Searched Cities:</Text>

      <FlatList
        data={cityList}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.cityItem} onPress={() => handleSelectCity(item)}>
            <View>
            <Text style={styles.cityText}>{item.name}, {item.sys.country}</Text>
            <Image style={styles.iamg} source={{ uri: `https://openweathermap.org/img/wn/${item?.weather[0].icon}@2x.png`, }} />
            </View>
            <View>
            <Text style={styles.cityText}>{Math.round(item.main.temp)}°C</Text>
            <Text style={styles.cityText}>{item?.weather[0].main}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

export default Weather;

const styles = StyleSheet.create({
    iamg: {height:30,width:30},
  container: { flex: 1, padding: 20, backgroundColor: '#1c1b33' },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  txt: {
    color: '#fff',
    fontSize: 16,
  },
  cityItem: {
    backgroundColor: '#2e335a',
    padding: 12,
    borderRadius: 8,
    marginVertical: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cityText: {
    color: '#fff',
    fontSize: 16,
  },
});
