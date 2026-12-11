import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, SpaceGrotesk_300Light, SpaceGrotesk_400Regular, SpaceGrotesk_500Medium, SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { SpaceMono_400Regular, SpaceMono_700Bold } from '@expo-google-fonts/space-mono';
import { MemoryRouter, Navigate, Route, Routes } from './ui/router';
import Layout from './components/Layout';
import Welcome from './pages/Welcome';
import Signup from './pages/Signup';
import Quiz, { QuizIntro } from './pages/Quiz';
import Countries from './pages/Countries';
import Result from './pages/Result';
import Destinations from './pages/Destinations';
import Prepare from './pages/Prepare';
import Home from './pages/Home';
import Discover from './pages/Discover';
import Explore from './pages/Explore';
import Place from './pages/Place';
import Destination, { DestinationInfo } from './pages/Destination';
import Event from './pages/Event';
import Community from './pages/Community';
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';
import Saved from './pages/Saved';
import Network from './pages/Network';
import Settings from './pages/Settings';
import Trips from './pages/Trips';
import Trip from './pages/Trip';
import TripSaved from './pages/TripSaved';
import { CityPicker, CreateBudget, CreateChoice, CreateCriteria, CreateLodging, CreateStops, CreateTransport, CreateTravelers } from './pages/CreateFlow';
import { EventFilters, EventNew, EventParticipants } from './pages/Events';
import Vibi, { VibiFlow } from './pages/Vibi';
import Proposal from './pages/Proposal';
import Modify from './pages/Modify';
import Transport from './pages/Transport';
import { ManualActivityForm, ManualAdd, ManualFree, ManualProgram } from './pages/Manual';
import Upcoming from './pages/Upcoming';
import TripMap from './pages/TripMap';
import { Bookings, Flight, ReminderDone, ReminderForm } from './pages/Bookings';
import { Leg, RouteCompare, RouteDetail } from './pages/Routes';
import Collaborate from './pages/Collaborate';
import { Carnet, CarnetPreview, CarnetVisibility, SouvenirForm } from './pages/Carnet';
import { ChooseTrip, PlanVisit } from './pages/PlanVisit';
import { Chat, Messages } from './pages/Messages';
import { FriendRequest, NearbyEvent, NearbyPlace, Notifications, RequestDone } from './pages/Notifications';
import { AllTrophies, RewardDetail, Rewards, TrophyUnlocked } from './pages/Trophies';
import { PostDetail, PublishItinerary, Published, VibeCarnet, VibeProfile } from './pages/CommunityExtra';
import Soon from './pages/Soon';
import ActivityEdit from './pages/ActivityEdit';

export default function App() {
  const [fontsLoaded] = useFonts({ SpaceGrotesk_300Light, SpaceGrotesk_400Regular, SpaceGrotesk_500Medium, SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold, SpaceMono_400Regular, SpaceMono_700Bold });
  if (!fontsLoaded) return null;
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <MemoryRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Welcome />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/intro" element={<QuizIntro />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/countries" element={<Countries />} />
          <Route path="/result" element={<Result />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/prepare" element={<Prepare />} />
          <Route path="/home" element={<Home />} />
          <Route path="/discover" element={<Discover />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/place/:id" element={<Place />} />
          <Route path="/destination/rome" element={<Destination />} />
          <Route path="/destination/:id" element={<DestinationInfo />} />
          <Route path="/events/filters" element={<EventFilters />} />
          <Route path="/events/participants" element={<EventParticipants />} />
          <Route path="/events/new" element={<EventNew />} />
          <Route path="/event/:id" element={<Event />} />
          <Route path="/community" element={<Community />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/edit" element={<EditProfile />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="/network" element={<Network />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/trips" element={<Trips />} />
          <Route path="/trip" element={<Trip />} />
          <Route path="/upcoming/:id" element={<Upcoming />} />
          <Route path="/trip/map" element={<TripMap />} />
          <Route path="/trip/bookings" element={<Bookings />} />
          <Route path="/trip/flight" element={<Flight />} />
          <Route path="/trip/reminder" element={<ReminderForm />} />
          <Route path="/trip/reminder-done" element={<ReminderDone />} />
          <Route path="/trip/route" element={<RouteDetail />} />
          <Route path="/trip/compare" element={<RouteCompare />} />
          <Route path="/trip/collaborate" element={<Collaborate />} />
          <Route path="/leg" element={<Leg />} />
          <Route path="/carnet" element={<Carnet />} />
          <Route path="/carnet/new" element={<SouvenirForm />} />
          <Route path="/carnet/edit/:id" element={<SouvenirForm />} />
          <Route path="/carnet/preview" element={<CarnetPreview />} />
          <Route path="/carnet/visibility" element={<CarnetVisibility />} />
          <Route path="/plan" element={<ChooseTrip />} />
          <Route path="/plan/visit" element={<PlanVisit />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/messages/:id" element={<Chat />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/request" element={<FriendRequest />} />
          <Route path="/request/done" element={<RequestDone />} />
          <Route path="/nearby/event" element={<NearbyEvent />} />
          <Route path="/nearby/place" element={<NearbyPlace />} />
          <Route path="/trophies" element={<AllTrophies />} />
          <Route path="/trophy/:id" element={<TrophyUnlocked />} />
          <Route path="/rewards" element={<Rewards />} />
          <Route path="/rewards/:id" element={<RewardDetail />} />
          <Route path="/community/post" element={<PostDetail />} />
          <Route path="/community/publish" element={<PublishItinerary />} />
          <Route path="/community/published" element={<Published />} />
          <Route path="/viber/:id" element={<VibeProfile />} />
          <Route path="/viber/:id/carnet" element={<VibeCarnet />} />
          <Route path="/trip-saved" element={<TripSaved />} />
          <Route path="/create" element={<CreateCriteria />} />
          <Route path="/create/city" element={<CityPicker />} />
          <Route path="/create/transport" element={<CreateTransport />} />
          <Route path="/create/budget" element={<CreateBudget />} />
          <Route path="/create/lodging" element={<CreateLodging />} />
          <Route path="/create/stops" element={<CreateStops />} />
          <Route path="/create/travelers" element={<CreateTravelers />} />
          <Route path="/create/choice" element={<CreateChoice />} />
          <Route path="/create/vibi" element={<Vibi mode="create" />} />
          <Route path="/vibi" element={<Vibi mode="chat" />} />
          <Route path="/vibi/ask/:flow" element={<VibiFlow />} />
          <Route path="/proposal" element={<Proposal />} />
          <Route path="/modify" element={<Modify />} />
          <Route path="/transport" element={<Transport />} />
          <Route path="/manual" element={<CreateCriteria />} />
          <Route path="/manual/program" element={<ManualProgram />} />
          <Route path="/manual/add" element={<ManualAdd />} />
          <Route path="/manual/form" element={<ManualActivityForm />} />
          <Route path="/manual/free" element={<ManualFree />} />
          <Route path="/activity" element={<ActivityEdit />} />
          <Route path="/soon" element={<Soon />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Route>
      </Routes>
      </MemoryRouter>
    </SafeAreaProvider>
  );
}
