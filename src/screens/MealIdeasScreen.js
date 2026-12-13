// src/screens/MealIdeasScreen.js
// Screen 2 (List): a FIBOW Quick Idea + simple meals from the API, shown in a FlatList

import { View, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BackButton from '../components/BackButton';
import TitleCard from '../components/TitleCard';
import RecipeCard from '../components/RecipeCard';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';
import EmptyState from '../components/EmptyState';
import PrimaryButton from '../components/PrimaryButton';
import useApiData from '../hooks/useApiData';
import { searchRecipes } from '../services/spoonacular';
import { useKitchen } from '../context/KitchenContext';
import { createQuickIdea } from '../utils/quickIdea';
import { useBottomSpace } from '../utils/layout';
import { colors, spacing } from '../theme';

const labelFor = (minutes) => (minutes >= 60 ? `${minutes / 60} hr` : `${minutes} min`);

export default function MealIdeasScreen({ navigation, route }) {
  const { state } = useKitchen();
  const insets = useSafeAreaInsets();
  const bottomSpace = useBottomSpace();

  const ingredients = route.params?.ingredients ?? [];
  const minutes = route.params?.minutes ?? 30;
  const hasSearch = ingredients.length > 0;

  // Custom hook: runs the API call and tracks loading / error
  const { data, loading, error, refetch } = useApiData(
    () => (hasSearch ? searchRecipes(ingredients, minutes) : Promise.resolve([])),
    [ingredients.join(','), minutes]
  );

  // FIBOW Quick Idea: built instantly on the phone (no API call)
  const quickIdea = hasSearch ? createQuickIdea(ingredients, minutes) : null;
  const apiRecipes = !loading && !error && data ? data : [];
  const meals = quickIdea ? [quickIdea, ...apiRecipes] : apiRecipes;

  const caption = () => {
    if (!hasSearch) return null;
    if (loading) return 'Looking for more meals...';
    if (meals.length === 0) return `No meals ready in ${labelFor(minutes)}`;
    return `${meals.length} ${meals.length === 1 ? 'meal' : 'meals'} ready in ${labelFor(minutes)} or less`;
  };

  // Shown only when the list is completely empty
  const renderEmpty = () => {
    if (!hasSearch) {
      return (
        <EmptyState icon="nutrition-outline" title="Pick your ingredients" message="Choose what you have in My Kitchen, then tap Find meals.">
          <PrimaryButton title="Go to My Kitchen" onPress={() => navigation.navigate('Kitchen')} />
        </EmptyState>
      );
    }
    if (loading || error) return null; // the footer shows these
    return (
      <EmptyState
        title="Let's make it easier"
        message={`No meal is ready in ${labelFor(minutes)} with what you picked. Add a few more ingredients you have, like bread, cheese or eggs.`}
      >
        <PrimaryButton title="Add more ingredients" icon="add" onPress={() => navigation.navigate('Kitchen')} />
      </EmptyState>
    );
  };

  // Loading and errors appear under the Quick Idea, so the user always sees something
  const renderFooter = () => {
    if (!hasSearch) return null;
    if (loading) return <LoadingView message="Finding more simple meals..." />;
    if (error) return <View style={styles.footer}><ErrorView message={error} onRetry={refetch} /></View>;
    return null;
  };

  const header = (
    <View style={styles.header}>
      <BackButton onPress={() => navigation.navigate('Kitchen')} />
      <TitleCard
        title="Meal ideas"
        subtitle={hasSearch ? `Made for: ${ingredients.join(', ')}` : 'No ingredients yet'}
        caption={caption()}
      />
    </View>
  );

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.md, paddingBottom: bottomSpace }]}
      data={meals}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item, index }) => (
        <RecipeCard
          recipe={item}
          eatOutPrice={state.eatOutPrice}
          isBestMatch={index === (quickIdea ? 1 : 0)}
          onPress={() => navigation.navigate('MealDetails', { recipe: item })}
        />
      )}
      ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      ListHeaderComponent={header}
      ListEmptyComponent={renderEmpty}
      ListFooterComponent={renderFooter}
      refreshControl={
        hasSearch ? <RefreshControl refreshing={loading && !!data} onRefresh={refetch} tintColor={colors.action} /> : undefined
      }
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl },
  header: { gap: spacing.lg, marginBottom: spacing.lg },
  footer: { marginTop: spacing.md },
});
