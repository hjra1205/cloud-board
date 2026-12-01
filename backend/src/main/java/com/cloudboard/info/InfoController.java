package com.cloudboard.info;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.Map;

/**
 * 시연용: 어떤 Pod가 응답했는지, 어떤 버전(이미지 태그)이 배포됐는지 보여준다.
 * CI/CD 시연 때 push 후 version 값이 바뀌는 것으로 배포를 확인할 수 있다.
 */
@RestController
public class InfoController {

    private final String version;

    public InfoController(@Value("${app.version}") String version) {
        this.version = version;
    }

    @GetMapping("/api/info")
    public Map<String, String> info() {
        return Map.of("version", version, "pod", hostname());
    }

    private static String hostname() {
        try {
            return InetAddress.getLocalHost().getHostName();
        } catch (UnknownHostException e) {
            return "unknown";
        }
    }
}
