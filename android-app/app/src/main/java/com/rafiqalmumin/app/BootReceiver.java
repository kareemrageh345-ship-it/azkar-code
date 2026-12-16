package com.rafiqalmumin.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** بعد إعادة تشغيل الهاتف أو تغيير الوقت: إعادة جدولة منبهات الأذان المحفوظة. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        AlarmScheduler.scheduleFromPrefs(context);
    }
}
