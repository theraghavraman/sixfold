package com.theraghavraman.sixfold;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.Configuration;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;

/** What the reminder and the widget know without opening the page: the streak, today's games and the player's language. */
final class Today {
    private Today() { }

    static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences("today", Context.MODE_PRIVATE);
    }

    /** The date as the page writes it, such as 2026-12-30. */
    static String date(int daysAgo) {
        Calendar c = Calendar.getInstance();
        c.add(Calendar.DAY_OF_YEAR, -daysAgo);
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(c.getTime());
    }

    static void save(Context context, int streak, int done, String played, String language) {
        SharedPreferences.Editor e = prefs(context).edit().putInt("streak", streak).putInt("done", done)
            .putString("told", date(0)).putString("language", language);
        if (!played.isEmpty()) e.putString("played", played);
        e.apply();
        Widget.refresh(context);
    }

    static boolean playedToday(Context context) {
        return date(0).equals(prefs(context).getString("played", ""));
    }

    /** Games done today. The page last spoke on another day if the player has not opened it yet. */
    static int done(Context context) {
        return date(0).equals(prefs(context).getString("told", "")) ? prefs(context).getInt("done", 0) : 0;
    }

    /** The streak, or -1 if the app has been closed so long that only the page can work it out. */
    static int streak(Context context) {
        String told = prefs(context).getString("told", "");
        return date(0).equals(told) || date(1).equals(told) ? prefs(context).getInt("streak", 0) : -1;
    }

    /** The app has its own language switch, which may differ from the phone's. */
    static Context inLanguage(Context context) {
        Configuration c = new Configuration(context.getResources().getConfiguration());
        c.setLocale(new Locale(prefs(context).getString("language", "en")));
        return context.createConfigurationContext(c);
    }
}
