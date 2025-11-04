import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import React from 'react'
import Home from '../screens/Home';
import Weather from '../screens/Weather';
import MapVi from '../screens/MapVi';

const StackNavigation = () => {
    const Stack = createNativeStackNavigator();
  return (
    <NavigationContainer>
        <Stack.Navigator screenOptions={{headerShown: false}}>
            <Stack.Screen name='Home' component={Home} />
            <Stack.Screen name='Weather' component={Weather} />
            <Stack.Screen name='MapVi' component={MapVi} />
        </Stack.Navigator>
    </NavigationContainer>
  )
}

export default StackNavigation

