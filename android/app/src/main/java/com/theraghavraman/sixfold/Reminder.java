package com.theraghavraman.sixfold;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import java.util.Calendar;

/** One quiet notification a day, at the time the player chose, and only if they have not played yet. */
public class Reminder extends BroadcastReceiver {
    private static final String RING = "com.theraghavraman.sixfold.REMIND";
    private static final String CHANNEL = "daily";
    private static final int NOTE = 1;

    /** Sets the time, such as 19:00, or switches the reminder off with an empty text. */
    static void set(Context context, String time) {
        Today.prefs(context).edit().putString("remind", time).apply();
        plan(context);
    }

    private static void plan(Context context) {
        AlarmManager alarms = context.getSystemService(AlarmManager.class);
        PendingIntent ring = PendingIntent.getBroadcast(context, 0, new Intent(context, Reminder.class).setAction(RING),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        alarms.cancel(ring);
        String time = Today.prefs(context).getString("remind", "");
        if (!time.matches("\\d\\d:\\d\\d")) return;
        Calendar at = Calendar.getInstance();
        at.set(Calendar.HOUR_OF_DAY, Integer.parseInt(time.substring(0, 2)));
        at.set(Calendar.MINUTE, Integer.parseInt(time.substring(3)));
        at.set(Calendar.SECOND, 0);
        if (at.getTimeInMillis() <= System.currentTimeMillis()) at.add(Calendar.DAY_OF_YEAR, 1);
        // Android may move this by a few minutes to save battery. An exact alarm would need another permission.
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at.getTimeInMillis(), ring);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        if (RING.equals(intent.getAction()) && !Today.playedToday(context)) show(context);
        plan(context);
    }

    private static void show(Context context) {
        Context words = Today.inLanguage(context);
        NotificationManager notes = context.getSystemService(NotificationManager.class);
        notes.createNotificationChannel(new NotificationChannel(CHANNEL, words.getString(R.string.reminder_channel),
            NotificationManager.IMPORTANCE_DEFAULT));
        int streak = Today.streak(context);
        PendingIntent open = PendingIntent.getActivity(context, 0, new Intent(context, MainActivity.class),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        notes.notify(NOTE, new Notification.Builder(context, CHANNEL)
            .setSmallIcon(R.drawable.flower)
            .setColor(context.getColor(R.color.page))
            .setContentTitle(words.getString(R.string.reminder_title))
            .setContentText(streak > 1 ? words.getString(R.string.reminder_streak, streak) : words.getString(R.string.reminder_text))
            .setContentIntent(open)
            .setAutoCancel(true)
            .build());
    }

    /** Called when the player opens the app: the reminder has done its job. */
    static void clear(Context context) {
        context.getSystemService(NotificationManager.class).cancel(NOTE);
    }
}
