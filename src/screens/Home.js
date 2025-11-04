import { Button, FlatList, Image, ImageBackground, StyleSheet, Text, TextInput, ScrollView, TouchableOpacity, View } from 'react-native'
import React, { use, useEffect, useState,useRef } from 'react'
import LinearGradient from 'react-native-linear-gradient'
import { useNavigation, useRoute } from '@react-navigation/native'
import Geolocation from '@react-native-community/geolocation';
const Home = () => {
    const route = useRoute();
    const selectedCity = route.params?.selectedCity;
    const navigation = useNavigation();
    const [fetchData, setFetchData] = useState([]);
    const [cast, setCast] = useState('hourly')
    const [hourlyData, setHourlyData] = useState([]);
    const [weeklyData, setWeeklyData] = useState([])
    const [cityName, setCityName] = useState('');
   useEffect(() => {
  if (selectedCity) {
    GetWeatherByCity(selectedCity.name);
  } else {
    Geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        GetWeatherByCoords(latitude, longitude);
      },
      (error) => {
        console.warn("Location error:", error.message);
        GetWeatherByCity('Lahore'); // fallback
      },
    );
  }
}, [selectedCity]);
 
    const getWeeklyData = async (city) => {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=e9f46e1a365bd71fed9b5f9876263f6e&units=metric&lang=en`)
        const jsonResponse = await response.json();
        // const hourly = jsonResponse.list.slice(0, 8); // next 24 hours (3hr * 8)
        const hourly = jsonResponse.list;
        const seenDates = new Set();
        const daily = jsonResponse.list.filter(item => {
            const date = new Date(item.dt * 1000).toDateString();
            if (seenDates.has(date)) return false;
            seenDates.add(date);
            return true;
        });


        setHourlyData(hourly);
        setWeeklyData(daily);
    }

    const API_KEY = 'e9f46e1a365bd71fed9b5f9876263f6e'
 const GetWeatherByCity = async (city) => {
  const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`);
  const result = await response.json();
  setFetchData(result);
  setCityName(city);
  getWeeklyData(city);
};
const GetWeatherByCoords = async (lat, lon) => {
  const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
  const result = await response.json();
  setFetchData(result);
  setCityName(result.name);
  getWeeklyData(result.name);
};

    const RenderItem = ({ item }) => {

        if (!item || !item.dt) return null;
        const timestamp = item.dt * 1000;
        const date = new Date(timestamp);
        // Convert to "Monday", "Tuesday", etc.
        const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
        const hours = date.getHours();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const formattedHour = hours % 12 === 0 ? 12 : hours % 12;
        const time = `${formattedHour} ${ampm}`;

        // Use OpenWeatherMap icon if available
        const iconCode = item.weather?.[0]?.icon;
        const temp = item.main?.temp;

        return (
            <TouchableOpacity>
                <View style={styles.list}>

                    <Text style={[styles.txt, { fontSize: 15 }]}>{cast === 'weekly' ? dayName : time}</Text>

                    {iconCode ? (
                        <Image
                            style={{ height: 35, width: 35, marginVertical: 10 }}
                            source={{ uri: `https://openweathermap.org/img/wn/${iconCode}@2x.png` }}
                        />
                    ) : null}
                    {/* 
        {temp !== undefined ? (
          <Text style={[styles.txt, { fontSize: 15 }]}>{Math.round(temp)}°</Text>
        ) : null} */}

                    <Text style={[styles.txt, { fontSize: 15 }]}>{item.main?.temp}°</Text>

                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.main}>
            <ImageBackground style={styles.bgIm} resizeMode='cover' source={require('../assets/images/back.png')}>
                {/* <ScrollView style={{flex:1}}> */}
                <View style={styles.second}>
                    {/* {!fetchData ? (
  <Text style={[styles.txt, { fontSize: 18 }]}>Fetching weather...</Text>
) : (
  <> */}
                    <Text style={styles.txt}>{fetchData?.name || 'Loading...'}</Text>
                    <Text style={[styles.txt, { fontSize: 60, fontWeight: '200' }]}>{fetchData?.main?.temp !== undefined ? `${Math.round(fetchData.main.temp)}°` : '--'}</Text>
                    <Text style={[styles.txt, { fontSize: 20, color: 'grey' }]}> {fetchData?.weather?.[0]?.main || ''}</Text>
                    {fetchData?.weather?.[0]?.icon ? (
                        <Image style={styles.iamg} source={{ uri: `https://openweathermap.org/img/wn/${fetchData.weather[0].icon}@2x.png`, }} />
                    ) : null}
                    <Text style={[styles.txt, { fontSize: 18, color: 'white' }]}>
                        {fetchData?.main?.temp_min !== undefined ? `${Math.round(fetchData.main.temp_min)}°` : ''}
                    </Text>
                    {/* </> )} */}
                </View>
                <View style={{ flex: 0.6, alignItems: 'center', }}>
                    <Image style={styles.img} source={require('../assets/images/house.png')} resizeMode='contain' />
                    <LinearGradient colors={['#48319dc4', '#2e335ad0', '#1c1b33dd']} style={styles.linearGradient}>
                        <View style={styles.row}>
                            <TouchableOpacity onPress={() => setCast('hourly')}>
                                <Text style={[styles.txt, { fontSize: 18, color: '#c6c5c8ff' }]}>Hourly Forecast</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => setCast('weekly')}>
                                <Text style={[styles.txt, { fontSize: 18, color: '#c6c5c8ff' }]}>Weekly Forecast</Text>
                            </TouchableOpacity>
                        </View>
                        <View style={{ height: 120, width: '100%' }}>
                            <FlatList
                                data={cast === 'hourly' ? hourlyData : weeklyData}
                                renderItem={(item) => RenderItem(item)}
                                horizontal
                            />
                        </View>
                        <View style={styles.row}>
                            <View>
                                <TouchableOpacity>
                                <Image source={require('../assets/images/Symbol.png')} style={styles.sym} />
                                </TouchableOpacity>
                            </View>
                            <View style={styles.lst}>
                                {/* <Image source={require('../assets/images/Subtract.png')} style={{height:100,width:'100%',resizeMode: 'contain',}} /> */}
                                <TouchableOpacity onPress={() => navigation.navigate('Weather', { cityName })} style={styles.tchb}>
                                    <Image source={require('../assets/images/plus.png')} style={styles.imgg} />
                                </TouchableOpacity>

                            </View>
                            <View>
                                <Image source={require('../assets/images/menu.png')} style={styles.imgg1} />

                            </View>
                        </View>
                    </LinearGradient>

                </View>

            </ImageBackground>
            {/* </ScrollView> */}
        </View>

    )
}

export default Home

const styles = StyleSheet.create({
    iamg: { height: 60, width: 60, marginVertical: 10 },
    bgIm: { flex: 1, height: '100%', width: '100%' },
    imgg1: { height: 30, width: 30, resizeMode: 'contain' },
    imgg: { height: 40, width: 40, resizeMode: 'contain', },
    lst: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    sym: { height: 30, width: 30, resizeMode: 'contain' },
    main: { flex: 1, backgroundColor: 'white' },
    tchb: { borderRadius: 30, backgroundColor: 'white', elevation: 5, padding: 10 },
    second: { flex: 0.4, alignItems: 'center' },
    txt: { fontSize: 34, color: 'white' },
    img: { height: '100%', width: '100%' },
    linearGradient: { paddingTop: 10, paddingLeft: 15, paddingRight: 15, borderTopLeftRadius: 20, position: 'absolute', height: '70%', width: '100%', bottom: 0 },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', margin: 10 },
    list: { borderRadius: 30, borderColor: 'white', backgroundColor: '#48319d9c', padding: 10, margin: 5, elevation: 5 }
})