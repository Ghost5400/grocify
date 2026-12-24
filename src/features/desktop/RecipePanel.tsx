// src/features/desktop/RecipePanel.tsx
// Recipes on the open door. The list stays mounted behind a recipe, so going back
// returns to the same place and the same mix.

import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { TextButton } from '@/components/TextButton';
import { findRecipe } from '@/domain/recipes';
import { RecipeDetail } from '@/features/recipes/RecipeDetail';
import { RecipeList } from '@/features/recipes/RecipeList';
import { colors, spacing, typography } from '@/theme/tokens';
import { PanelHeader } from './PanelHeader';

export interface RecipePanelProps {
  initialFoodId: string | null;
  initialRecipeId: string | null;
  onClose: () => void;
}

export function RecipePanel({ initialFoodId, initialRecipeId, onClose }: RecipePanelProps) {
  const [recipeId, setRecipeId] = useState(initialRecipeId);
  const recipe = findRecipe(recipeId);

  return (
    <View style={styles.panel}>
      {recipe && (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <TextButton
            testID="recipe-back"
            label="‹ All recipes"
            textStyle={typography.label}
            style={styles.back}
            color={colors.brand.forest}
            onPress={() => setRecipeId(null)}
          />
          <PanelHeader title={recipe.name} brushColor="#E9A82A" onClose={onClose} />
          <RecipeDetail key={recipe.id} recipe={recipe} />
        </ScrollView>
      )}
      <ScrollView
        style={recipe && styles.hidden}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <PanelHeader title="What to cook" brushColor="#E9A82A" onClose={onClose} />
        <RecipeList initialFoodId={initialFoodId} onOpen={setRecipeId} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    flex: 1,
  },
  content: {
    padding: spacing.xxl,
    gap: spacing.xl,
  },
  back: {
    alignSelf: 'flex-start',
    marginVertical: -spacing.md,
  },
  hidden: {
    display: 'none',
  },
});
