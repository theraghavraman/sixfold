package com.theraghavraman.sixfold;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

/** The home screen widget: the streak, and how many of today's six are done. Tapping it opens the app. */
public class Widget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        Context words = Today.inLanguage(context);
        int streak = Today.streak(context), done = Today.done(context);
        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget);
        v.setTextViewText(R.id.streak, streak < 0 ? "Sixfold" : words.getString(R.string.widget_streak, streak));
        v.setTextViewText(R.id.done, done > 5 ? words.getString(R.string.widget_all_done)
            : words.getString(R.string.widget_done, done));
        v.setOnClickPendingIntent(R.id.widget, PendingIntent.getActivity(context, 0, new Intent(context, MainActivity.class),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        for (int id : ids) manager.updateAppWidget(id, v);
    }

    static void refresh(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (manager == null) return;        // a few phones have no widgets
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, Widget.class));
        if (ids.length > 0) new Widget().onUpdate(context, manager, ids);
    }
}
