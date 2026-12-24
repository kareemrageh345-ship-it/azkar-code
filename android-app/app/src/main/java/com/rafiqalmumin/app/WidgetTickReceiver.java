// نبضة كل دقيقة لتحديث الودجتات خارج التطبيق
package com.rafiqalmumin.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class WidgetTickReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context ctx, Intent intent) {
        Widgets.updateAll(ctx);
        Widgets.scheduleTick(ctx);
    }
}
