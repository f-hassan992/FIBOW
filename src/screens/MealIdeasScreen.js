// src/screens/MealIdeasScreen.js
// Screen 2 (List): a FIBOW Quick Idea + recipes from the API, shown in a FlatList

import { View, Text, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BackButton from '../components/BackButton';
import TitleCard from '../components/TitleCard';
import RecipeCard from '../components/RecipeCard';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';
import EmptyState from '../components/EmptyState';
import PrimaryButton from '../components/PrimaryButton';
import useApiData from '../hooks/useApiData';
import { findDishImage, searchRecipes } from '../services/spoonacular';
import { useKitchen } from '../context/KitchenContext';
import { createQuickIdea } from '../utils/quickIdea';
import { useBottomSpace } from '../utils/layout';
import { colors, fonts, radius, spacing } from '../theme';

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
    () => (hasSearch ? searchRecipes(ingredients, minutes) : Promise.resolve({ recipes: [], longerOnly: false, maxTime: minutes })),
    [ingredients.join(','), minutes]
  );

  // FIBOW Quick Idea: made from exactly the user's ingredients (rules on the phone)
  const idea = hasSearch ? createQuickIdea(ingredients) : null;

  // ...and the API finds a photo that looks like it
  const { data: ideaImage } = useApiData(
    () => (idea ? findDishImage(idea.imageQuery, idea.mainIngredient) : Promise.resolve(null)),
    [idea?.imageQuery]
  );
  const quickIdea = idea ? { ...idea, image: ideaImage ?? null } : null;
  const apiRecipes = !loading && !error && data ? data.recipes : [];
  const longerOnly = !loading && !error && !!data?.longerOnly;
  const meals = quickIdea ? [quickIdea, ...apiRecipes] : apiRecipes;
  const firstApiIndex = quickIdea ? 1 : 0;

  const caption = () => {
    if (!hasSearch) return null;
    if (loading) return 'Looking for recipes...';
    if (longerOnly) return `Nothing ready in ${labelFor(minutes)}, so here are meals up to ${data.maxTime} min`;
    if (meals.length === 0) return `No meals ready in ${labelFor(minutes)}`;
    return `${meals.length} ${meals.length === 1 ? 'meal' : 'meals'} ready in about ${labelFor(minutes)}`;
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
      <EmptyState title="Let's make it easier" message="No recipe matches what you picked yet. Add a few more ingredients you have, like bread, cheese or eggs.">
        <PrimaryButton title="Add more ingredients" icon="add" onPress={() => navigation.navigate('Kitchen')} />
      </EmptyState>
    );
  };

  // Loading and errors appear under the Quick Idea, so the user always sees something
  const renderFooter = () => {
    if (!hasSearch) return null;
    if (loading) return <LoadingView message="Finding recipes for you..." />;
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
        <View style={styles.itemWrap}>
          {/* Note before longer recipes: the Quick Idea above is the "cook now" option */}
          {longerOnly && index === firstApiIndex ? (
            <View style={styles.notice}>
              <Ionicons name="time-outline" size={18} color={colors.action} />
              <Text style={styles.noticeText}>
                No recipe is ready in {labelFor(minutes)}. These take up to {data.maxTime} min
                {quickIdea ? ', or cook the FIBOW idea above right now.' : '.'}
              </Text>
            </View>
          ) : null}
          <RecipeCard
            recipe={item}
            eatOutPrice={state.eatOutPrice}
            isBestMatch={index === firstApiIndex && !longerOnly}
            onPress={() => navigation.navigate('MealDetails', { recipe: item })}
          />
        </View>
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
  itemWrap: { gap: spacing.md },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  noticeText: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: 14, lineHeight: 20, color: colors.primary },
});
