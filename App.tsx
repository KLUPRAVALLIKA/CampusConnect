import React, { useEffect, useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import {
  View,
  Text,
  ScrollView,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  Alert,
} from 'react-native';

import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  onSnapshot
} from 'firebase/firestore';


import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from './firebaseConfig';

import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';

import { NavigationContainer } from '@react-navigation/native';

import {
  createNativeStackNavigator
} from '@react-navigation/native-stack';

import type {
  NativeStackScreenProps
} from '@react-navigation/native-stack';



type Event = {
  id: string | number;
  name: string;
  date: string;
  type: string;
  emoji: string;
  venue: string;
  description: string;
};

type RootStackParamList = {
  Signup: undefined;
  Login: undefined;
  Home: undefined;
  EventDetails: { event: Event };
  Profile: undefined;
  MyRegistrations: undefined;
  AddEvent: undefined;
  Dashboard: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const events: Event[] = [
  {
    id: 1,
    name: 'Tech Fest 2026',
    date: '20 Dec',
    type: 'Technical',
    emoji: '💻',
    venue: 'College Auditorium',
    description: 'Explore technology, innovation and exciting technical competitions.'
  },
  {
    id: 2,
    name: 'Cultural Night',
    date: '23 Dec',
    type: 'Cultural',
    emoji: '🎭',
    venue: 'College Open Stage',
    description: 'Celebrate music, dance, creativity and campus culture.'
  },
  {
    id: 3,
    name: 'AI Workshop',
    date: '26 Dec',
    type: 'Workshop',
    emoji: '🤖',
    venue: 'Computer Lab',
    description: 'Discover Artificial Intelligence through practical learning.'
  }
];

type HomeProps = NativeStackScreenProps<RootStackParamList, 'Home'>;


function HomeScreen({ navigation }: HomeProps) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState('All');
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
  useCallback(() => {
    const fetchEvents = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'events'));

        const data = snapshot.docs.map(item => ({
          id: item.id,
          ...item.data(),
        })) as Event[];

        setEvents(data);
      } catch (error) {
        console.log('Events fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [])
);

  const filteredEvents = events.filter(event =>
    event.name.toLowerCase().includes(search.toLowerCase()) &&
    (selected === 'All' || event.type === selected)
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>CampusConnect 🎓</Text>
            <Text style={styles.subtitle}>
              Your campus, your community.
            </Text>
          </View>

          <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
            <Text style={styles.avatar}>👩🏻</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.welcome}>
          <Text style={styles.greeting}>HELLO, STUDENT 👋</Text>
          <Text style={styles.heading}>
            Discover what's{'\n'}happening!
          </Text>
          <Text style={styles.description}>
            Explore events, meet people and create memories.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.register}
          onPress={() => navigation.navigate('Dashboard')}
        >
          <Text style={styles.registerText}>
            📊 View Dashboard →
          </Text>
        </TouchableOpacity>

        <TextInput
          style={styles.search}
          placeholder="🔍 Search college events..."
          value={search}
          onChangeText={setSearch}
        />

        <Text style={styles.section}>Explore Categories</Text>

        <View style={styles.categories}>
          {['All', 'Technical', 'Cultural', 'Workshop'].map(item => (
            <TouchableOpacity
              key={item}
              style={[
                styles.category,
                selected === item && styles.activeCategory
              ]}
              onPress={() => setSelected(item)}
            >
              <Text style={[
                styles.categoryText,
                selected === item && styles.activeText
              ]}>
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.register}
          onPress={() => navigation.navigate('AddEvent')}
        >
          <Text style={styles.registerText}>
            + Add New Event
          </Text>
        </TouchableOpacity>

        <View style={styles.eventHeader}>
          <Text style={styles.section}>Upcoming Events</Text>
          <Text style={styles.count}>
            {filteredEvents.length} Events
          </Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#333B82" />
        ) : (
          filteredEvents.map(event => (
            <View style={styles.eventCard} key={event.id}>
              <View style={styles.eventIcon}>
                <Text style={{ fontSize: 32 }}>{event.emoji}</Text>
              </View>

              <View style={styles.eventInfo}>
                <Text style={styles.eventType}>{event.type}</Text>
                <Text style={styles.eventName}>{event.name}</Text>
                <Text style={styles.eventDate}>
                  📅 {event.date}
                </Text>

                <TouchableOpacity
                  style={styles.register}
                  onPress={() =>
                    navigation.navigate('EventDetails', { event })
                  }
                >
                  <Text style={styles.registerText}>
                    View Details →
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        {!loading && filteredEvents.length === 0 && (
          <Text style={styles.empty}>No events found.</Text>
        )}

        <Text style={styles.footer}>
          Made for students, with ❤️
        </Text>
      </ScrollView>
    </View>
  );
}


type DetailsProps = NativeStackScreenProps<
  RootStackParamList,
  'EventDetails'
>;

function EventDetailsScreen({ route }: DetailsProps) {
  const { event } = route.params;

  const [student, setStudent] = useState<any>(null);
  const [mobile, setMobile] = useState('');
  const [year, setYear] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const user = auth.currentUser;
        if (!user) return;

        const ref = doc(db, 'students', user.uid);
        const snap = await getDoc(ref);

        if (snap.exists()) {
          setStudent(snap.data());
        }
      } catch (error) {
        console.log('Student fetch error:', error);
      }
    };

    fetchStudent();
  }, []);

  const handleRegister = async () => {
    const user = auth.currentUser;

    if (!user) {
      Alert.alert('Login Required', 'Please login first.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      Alert.alert('Invalid Number', 'Enter a valid 10-digit mobile number.');
      return;
    }

    if (!year) {
      Alert.alert('Select Year', 'Please select your year of study.');
      return;
    }

    try {
      setLoading(true);

      const registrationId = `${user.uid}_${event.id}`;

      const registrationRef = doc(
        db,
        'registrations',
        registrationId
      );

      await setDoc(registrationRef, {
        userId: user.uid,
        userEmail: user.email,
        studentName: student?.name || 'Student',
        department: student?.department || 'Not available',
        mobileNumber: mobile.trim(),
        yearOfStudy: year,
        eventId: event.id,
        eventName: event.name,
        eventDate: event.date,
        venue: event.venue,
        registeredAt: serverTimestamp(),
      });

      setRegistered(true);
      setShowForm(false);

      Alert.alert(
        'Registration Successful!',
        `You are registered for ${event.name}.`
      );
    } catch (error) {
      console.log('Registration error:', error);
      Alert.alert('Error', 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.detailsCard}>
        <Text style={styles.bigEmoji}>{event.emoji}</Text>

        <Text style={styles.headingDark}>{event.name}</Text>

        <Text style={styles.eventType}>{event.type} EVENT</Text>

        <Text style={styles.detailText}>
          📅 Date: {event.date}, 2026
        </Text>

        <Text style={styles.detailText}>
          📍 Venue: {event.venue}
        </Text>

        <Text style={styles.section}>About this event</Text>

        <Text style={styles.descriptionDark}>
          {event.description}
        </Text>

        {!registered && (
          <TouchableOpacity
            style={styles.register}
            onPress={() => setShowForm(!showForm)}
          >
            <Text style={styles.registerText}>
              {showForm ? 'Close Form' : 'Register for Event →'}
            </Text>
          </TouchableOpacity>
        )}

        {showForm && !registered && (
          <View style={{ marginTop: 20, gap: 12 }}>
            <Text style={styles.headingDark}>
              📝 Registration Details
            </Text>

            <Text style={styles.detailText}>
              Name: {student?.name || 'Loading...'}
            </Text>

            <Text style={styles.detailText}>
              Email: {student?.email || auth.currentUser?.email}
            </Text>

            <Text style={styles.detailText}>
              Department: {student?.department || 'Loading...'}
            </Text>

            <Text style={styles.section}>Mobile Number</Text>

            <TextInput
              style={{
                borderWidth: 1,
                borderColor: '#999',
                borderRadius: 10,
                padding: 12,
                color: '#222',
              }}
              placeholder="Enter 10-digit mobile number"
              placeholderTextColor="#888"
              keyboardType="phone-pad"
              maxLength={10}
              value={mobile}
              onChangeText={setMobile}
            />

            <Text style={styles.section}>Year of Study</Text>

            {['1st Year', '2nd Year', '3rd Year', '4th Year'].map(item => (
              <TouchableOpacity
                key={item}
                onPress={() => setYear(item)}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: year === item ? '#333B82' : '#999',
                  backgroundColor: year === item ? '#E8EAFB' : '#FFFFFF',
                }}
              >
                <Text style={{ color: '#222' }}>
                  {year === item ? '✓ ' : '○ '}
                  {item}
                </Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.register}
              onPress={handleRegister}
              disabled={loading || !student}
            >
              <Text style={styles.registerText}>
                {loading ? 'Submitting...' : 'Submit Registration ✓'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {registered && (
          <Text style={styles.registerText}>
            Registered Successfully ✓
          </Text>
        )}
      </View>
    </ScrollView>
  );
}



import { signOut } from 'firebase/auth';
import { doc, getDoc,setDoc,
  serverTimestamp } from 'firebase/firestore';


function ProfileScreen({ navigation }: any) {
  const [student, setStudent] = useState<any>(null);
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const user = auth.currentUser;

        if (user) {
          const ref = doc(db, 'students', user.uid);
          const snap = await getDoc(ref);

          if (snap.exists()) {
            const data = snap.data();
            setStudent(data);
            setName(data.name || '');
            setDepartment(data.department || '');
          }
        }
      } catch (error) {
        console.log('Profile error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSave = async () => {
    const user = auth.currentUser;

    if (!user || !name.trim() || !department.trim()) {
      Alert.alert('Required', 'Enter name and department.');
      return;
    }

    try {
      setSaving(true);

      await setDoc(
        doc(db, 'students', user.uid),
        {
          name: name.trim(),
          department: department.trim(),
        },
        { merge: true }
      );

      setStudent({
        ...student,
        name: name.trim(),
        department: department.trim(),
      });

      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.log('Update error:', error);
      Alert.alert('Error', 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.log('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#333B82" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.detailsCard}>
        <Text style={styles.bigEmoji}>👩🏻‍🎓</Text>

        <Text style={styles.headingDark}>My Profile</Text>

        <Text style={styles.detailText}>Email</Text>
        <Text style={styles.descriptionDark}>
          {student?.email || auth.currentUser?.email}
        </Text>

        <Text style={styles.detailText}>Student Name</Text>
        <TextInput
          style={styles.profileInput}
          value={name}
          onChangeText={setName}
          placeholder="Enter your name"
          placeholderTextColor="#888"
        />

        <Text style={styles.detailText}>Department</Text>
        <TextInput
          style={styles.profileInput}
          value={department}
          onChangeText={setDepartment}
          placeholder="Enter department"
          placeholderTextColor="#888"
        />

        <TouchableOpacity
          style={styles.register}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.registerText}>
            {saving ? 'Saving...' : 'Save Changes ✓'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.register}
          onPress={() => navigation.navigate('MyRegistrations')}
        >
          <Text style={styles.registerText}>
            My Registrations →
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.register}
          onPress={handleLogout}
        >
          <Text style={styles.registerText}>Logout →</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function MyRegistrationsScreen() {
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRegistrations = async () => {
      try {
        const user = auth.currentUser;

        if (!user) return;

        const registrationsRef = collection(db, 'registrations');

        const q = query(
          registrationsRef,
          where('userId', '==', user.uid)
        );

        const snapshot = await getDocs(q);

        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));

        setRegistrations(data);
      } catch (error) {
        console.log('Fetch registrations error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRegistrations();
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#333B82" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.headingDark}>My Registrations</Text>


      {registrations.length === 0 ? (
        <Text style={styles.descriptionDark}>
          You haven't registered for any events yet.
        </Text>
      ) : (
        registrations.map(item => (
          <View key={item.id} style={styles.detailsCard}>
            <Text style={styles.headingDark}>
              {item.eventName}
            </Text>
            <Text style={styles.detailText}>
              📅 Date: {item.eventDate || 'Not available'}, 2026
            </Text>

            <Text style={styles.detailText}>
              📍 Venue: {item.venue || 'Not available'}
            </Text>

            <Text style={styles.detailText}>
              Registration ID: {item.id}
            </Text>

            <Text style={styles.detailText}>
              📱 Mobile: {item.mobileNumber || 'Not available'}
            </Text>

            <Text style={styles.detailText}>
              🎓 Year: {item.yearOfStudy || 'Not available'}
            </Text>

            <Text style={styles.descriptionDark}>
              Status: Registered ✓
            </Text>
          </View>
        ))
      )}
    </View>
  );
}



function AddEventScreen({ navigation }: any) {
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [type, setType] = useState('Technical');
  const [emoji, setEmoji] = useState('🎓');
  const [venue, setVenue] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddEvent = async () => {
    if (!name.trim() || !date.trim() || !venue.trim() || !description.trim()) {
      Alert.alert('Missing Details', 'Please fill all fields.');
      return;
    }

    try {
      setLoading(true);

      await addDoc(collection(db, 'events'), {
        name: name.trim(),
        date: date.trim(),
        type,
        emoji,
        venue: venue.trim(),
        description: description.trim(),
        createdAt: serverTimestamp(),
      });

      Alert.alert('Success', 'Event added successfully!');
      navigation.goBack();
    } catch (error) {
      console.log('Add event error:', error);
      Alert.alert('Error', 'Could not add event.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.detailsCard}>
        <Text style={styles.headingDark}>Add New Event</Text>

        <TextInput
          style={styles.profileInput}
          placeholder="Event Name"
          value={name}
          onChangeText={setName}
        />

        <TextInput
          style={styles.profileInput}
          placeholder="Date (e.g. 25 Dec, 2026)"
          value={date}
          onChangeText={setDate}
        />

        <Text style={styles.section}>Event Type</Text>

        {['Technical', 'Cultural', 'Workshop'].map(item => (
          <TouchableOpacity key={item} onPress={() => setType(item)}>
            <Text style={styles.detailText}>
              {type === item ? '🔘' : '⚪'} {item}
            </Text>
          </TouchableOpacity>
        ))}

        <TextInput
          style={styles.profileInput}
          placeholder="Emoji (e.g. 🎓)"
          value={emoji}
          onChangeText={setEmoji}
        />

        <TextInput
          style={styles.profileInput}
          placeholder="Venue"
          value={venue}
          onChangeText={setVenue}
        />

        <TextInput
          style={styles.profileInput}
          placeholder="Event Description"
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <TouchableOpacity
          style={styles.register}
          onPress={handleAddEvent}
          disabled={loading}
        >
          <Text style={styles.registerText}>
            {loading ? 'Adding...' : 'Add Event ✓'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}


function DashboardScreen() {
  const [totalEvents, setTotalEvents] = useState(0);
  const [myRegistrations, setMyRegistrations] = useState(0);
  const [upcomingEvents, setUpcomingEvents] = useState(0);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const user = auth.currentUser;

      if (!user) {
        setLoading(false);
        return;
      }

      const eventsQuery = collection(db, 'events');

      const registrationsQuery = query(
        collection(db, 'registrations'),
        where('userId', '==', user.uid)
      );

      const unsubscribeEvents = onSnapshot(
        eventsQuery,
        snapshot => {
          setTotalEvents(snapshot.size);

          
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          const monthNames = [
            'jan', 'feb', 'mar', 'apr', 'may', 'jun',
            'jul', 'aug', 'sep', 'oct', 'nov', 'dec'
          ];

          setUpcomingEvents(
            snapshot.docs.filter(item => {
              const dateText = item.data().date.trim();

              const match = dateText.match(
                /^(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)\s+(\d{4})$/i
              );

              if (!match) return false;

              const day = Number(match[1]);
              const month = monthNames.indexOf(
                match[2].slice(0, 3).toLowerCase()
              );
              const year = Number(match[3]);

              if (month === -1) return false;

              const eventDate = new Date(year, month, day);

              return (
                eventDate.getDate() === day &&
                eventDate.getMonth() === month &&
                eventDate.getFullYear() === year &&
                eventDate >= today
              );
            }).length
          );

          setLoading(false);
        },
        error => {
          console.log('Events error:', error);
          setLoading(false);
        }
      );

      const unsubscribeRegistrations = onSnapshot(
        registrationsQuery,
        snapshot => {
          setMyRegistrations(snapshot.size);
        },
        error => console.log('Registration error:', error)
      );

      return () => {
        unsubscribeEvents();
        unsubscribeRegistrations();
      };
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#333B82" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.headingDark}>📊 Dashboard</Text>

      <View style={styles.detailsCard}>
        <Text style={styles.headingDark}>Total Events</Text>
        <Text style={styles.bigEmoji}>{totalEvents}</Text>
      </View>

      <View style={styles.detailsCard}>
        <Text style={styles.headingDark}>My Registrations</Text>
        <Text style={styles.bigEmoji}>{myRegistrations}</Text>
      </View>

      <View style={styles.detailsCard}>
        <Text style={styles.headingDark}>Upcoming Events</Text>
        <Text style={styles.bigEmoji}>{upcomingEvents}</Text>
      </View>
    </View>
  );
}


export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setChecking(false);
    });

    return unsubscribe;
  }, []);

  if (checking) {
    return (
      <View style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <ActivityIndicator size="large" color="#333B82" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        key={user ? 'authenticated' : 'guest'}
        initialRouteName={user ? 'Home' : 'Signup'}
        screenOptions={{
          headerStyle: { backgroundColor: '#333B82' },
          headerTintColor: '#FFFFFF'
        }}
      >
        {user ? (
          <>
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="EventDetails"
              component={EventDetailsScreen}
              options={{ title: 'Event Details' }}
            />

            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ title: 'My Profile' }}
            />
            <Stack.Screen
              name="MyRegistrations"
              component={MyRegistrationsScreen}
              options={{ title: 'My Registrations' }}
            />
            <Stack.Screen
              name="AddEvent"
              component={AddEventScreen}
              options={{ title: 'Add Event' }}
            />
            <Stack.Screen
              name="Dashboard"
              component={DashboardScreen}
              options={{ title: 'Dashboard' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Signup"
              component={SignupScreen}
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8FC',
    paddingTop: 15
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    marginTop: 15
  },
  logo: { fontSize: 23, fontWeight: 'bold', color: '#252B55' },
  subtitle: { color: '#888', marginTop: 4 },
  avatar: {
    fontSize: 30,
    backgroundColor: '#E7E9FF',
    padding: 10,
    borderRadius: 30
  },
  welcome: {
    backgroundColor: '#333B82',
    margin: 20,
    padding: 25,
    borderRadius: 20
  },
  greeting: { color: '#BFC8FF', fontSize: 12, fontWeight: 'bold' },
  heading: { color: 'white', fontSize: 30, fontWeight: 'bold', marginTop: 12 },
  description: { color: '#E0E3FF', marginTop: 10, lineHeight: 21 },
  search: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
    fontSize: 15,
    elevation: 2
  },
  section: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#252B55',
    marginHorizontal: 20,
    marginTop: 22
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 15
  },
  category: { padding: 10, backgroundColor: 'white', borderRadius: 20 },
  activeCategory: { backgroundColor: '#333B82' },
  categoryText: { color: '#555', fontSize: 12 },
  activeText: { color: 'white', fontWeight: 'bold' },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    margin: 20,
    marginBottom: 12
  },
  count: { color: '#888', fontSize: 12 },
  eventCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginBottom: 15,
    padding: 15,
    borderRadius: 15,
    elevation: 2
  },
  eventIcon: {
    width: 65,
    height: 85,
    backgroundColor: '#EEF0FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12
  },
  eventInfo: { flex: 1, marginLeft: 15 },
  eventType: { color: '#656FC1', fontSize: 11, fontWeight: 'bold' },
  eventName: { fontSize: 17, fontWeight: 'bold', color: '#252B55', marginTop: 5 },
  eventDate: { color: '#888', marginTop: 5, fontSize: 12 },
  register: {
    backgroundColor: '#333B82',
    padding: 11,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 12
  },
  registerText: { color: 'white', fontSize: 13, fontWeight: 'bold' },
  empty: { textAlign: 'center', color: '#888', margin: 30 },
  footer: { textAlign: 'center', color: '#999', margin: 25 },
  detailsCard: {
    backgroundColor: '#fff',
    padding: 20,
    marginVertical: 10,
    marginHorizontal: 15,
    borderRadius: 18,
    elevation: 3,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 130,
  },
  bigEmoji: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#333B82',
    marginTop: 8,
  },
  headingDark: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#252B55',
    textAlign: 'center',
    marginBottom: 10,
  },
  detailText: { color: '#555', fontSize: 15, marginTop: 18 },
  descriptionDark: {
    color: '#666',
    fontSize: 15,
    lineHeight: 24,
    marginTop: 15
  },
  profileInput: {
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 10,
    padding: 12,
    marginVertical: 8,
    color: '#222',
    backgroundColor: '#fff',
  }
});